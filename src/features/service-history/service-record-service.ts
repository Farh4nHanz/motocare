import { recordTotal } from "@/domain/calculations/cost";
import type { OdometerLog } from "@/domain/entities/odometer-log";
import type { ServiceItem } from "@/domain/entities/service-item";
import type { ServiceRecord } from "@/domain/entities/service-record";
import { assertWholeNumber, ValidationError } from "@/domain/validators/common";
import { assertChronological } from "@/domain/validators/odometer";
import { loadOdometerContext } from "@/features/odometer/load-odometer-context";
import type { MotoCareDatabase } from "@/infrastructure/database/db";
import { createComponentRepository } from "@/infrastructure/repositories/component-repository";
import { createMaintenanceRuleRepository } from "@/infrastructure/repositories/maintenance-rule-repository";
import { createOdometerRepository } from "@/infrastructure/repositories/odometer-repository";
import { createServiceRecordRepository } from "@/infrastructure/repositories/service-record-repository";

export interface NewServiceRecord {
	motorcycleId: string;
	odometer: number;
	serviceDate: string;
	serviceLocation?: string;
	laborCost: number;
	notes?: string;
	items: Pick<
		ServiceItem,
		"componentId" | "maintenanceRuleId" | "actionType" | "partCost" | "notes"
	>[];
}

export function createServiceRecordService(db: MotoCareDatabase) {
	const components = createComponentRepository(db);
	const rules = createMaintenanceRuleRepository(db);
	const odometerLogs = createOdometerRepository(db);
	const serviceRecords = createServiceRecordRepository(db);
	const tables = [
		db.motorcycles,
		db.components,
		db.maintenanceRules,
		db.odometerLogs,
		db.serviceRecords,
		db.serviceItems,
	];

	async function assertItem(
		motorcycleId: string,
		item: NewServiceRecord["items"][number],
	) {
		assertWholeNumber("partCost", item.partCost);
		const component = await components.findById(item.componentId);
		if (component?.motorcycleId !== motorcycleId) {
			throw new ValidationError("componentId", "Komponen tidak valid");
		}
		if (!item.maintenanceRuleId) return;
		const rule = await rules.findById(item.maintenanceRuleId);
		if (rule?.componentId !== item.componentId) {
			throw new ValidationError("maintenanceRuleId", "Aturan tidak valid");
		}
		if (rule.actionType !== item.actionType) {
			throw new ValidationError("actionType", "Tindakan tidak sesuai aturan");
		}
	}

	return {
		/** Record, item, dan log odometer disimpan dalam satu transaksi. */
		create(input: NewServiceRecord): Promise<ServiceRecord> {
			return db.transaction("rw", tables, async () => {
				const { items, ...data } = input;
				const { motorcycle, logs } = await loadOdometerContext(
					db,
					data.motorcycleId,
				);
				assertChronological(motorcycle, logs, {
					readingDate: data.serviceDate,
					odometer: data.odometer,
				});
				assertWholeNumber("laborCost", data.laborCost);
				if (items.length === 0) {
					throw new ValidationError("items", "Minimal satu item");
				}
				for (const item of items) await assertItem(data.motorcycleId, item);

				const now = new Date().toISOString();
				const record: ServiceRecord = {
					...data,
					id: crypto.randomUUID(),
					createdAt: now,
					updatedAt: now,
				};
				const log: OdometerLog = {
					id: crypto.randomUUID(),
					motorcycleId: data.motorcycleId,
					odometer: data.odometer,
					readingDate: data.serviceDate,
					source: "service",
					serviceRecordId: record.id,
					createdAt: now,
				};
				await serviceRecords.add(record);
				await serviceRecords.addItems(
					items.map((item) => ({
						...item,
						id: crypto.randomUUID(),
						serviceRecordId: record.id,
						createdAt: now,
					})),
				);
				await odometerLogs.add(log);
				return record;
			});
		},

		/** Riwayat terbaru lebih dulu, lengkap dengan item dan total. */
		async list(motorcycleId: ServiceRecord["motorcycleId"]) {
			const parts = await components.listByMotorcycle(motorcycleId);
			const items = await serviceRecords.listItemsByComponents(
				parts.map((part) => part.id),
			);
			const records = await serviceRecords.listByMotorcycle(motorcycleId);
			return records
				.sort(
					(a, b) =>
						b.serviceDate.localeCompare(a.serviceDate) ||
						b.odometer - a.odometer,
				)
				.map((record) => ({
					record,
					total: recordTotal(record, items),
					items: items
						.filter((item) => item.serviceRecordId === record.id)
						.map((item) => ({
							...item,
							componentName:
								parts.find((part) => part.id === item.componentId)?.name ?? "-",
						})),
				}));
		},

		cancel(recordId: string, cancelReason?: string): Promise<void> {
			return db.transaction("rw", tables, async () => {
				const record = await serviceRecords.findById(recordId);
				if (!record || record.canceledAt) {
					throw new ValidationError(
						"recordId",
						"Catatan tidak bisa dibatalkan",
					);
				}
				const now = new Date().toISOString();
				await serviceRecords.update(recordId, {
					canceledAt: now,
					cancelReason,
					updatedAt: now,
				});
				await odometerLogs.voidByServiceRecord(recordId, now);
			});
		},
	};
}
