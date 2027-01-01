import type { OdometerLog } from "@/domain/entities/odometer-log";
import type { ServiceItem } from "@/domain/entities/service-item";
import type { ServiceRecord } from "@/domain/entities/service-record";
import { assertWholeNumber, ValidationError } from "@/domain/validators/common";
import { assertChronological } from "@/domain/validators/odometer";
import type { MotoCareDatabase } from "@/infrastructure/database/db";
import { loadOdometerContext } from "@/infrastructure/repositories/odometer-repository";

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
		const component = await db.components.get(item.componentId);
		if (component?.motorcycleId !== motorcycleId) {
			throw new ValidationError("componentId", "Komponen tidak valid");
		}
		if (!item.maintenanceRuleId) return;
		const rule = await db.maintenanceRules.get(item.maintenanceRuleId);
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
				await db.serviceRecords.add(record);
				await db.serviceItems.bulkAdd(
					items.map((item) => ({
						...item,
						id: crypto.randomUUID(),
						serviceRecordId: record.id,
						createdAt: now,
					})),
				);
				await db.odometerLogs.add(log);
				return record;
			});
		},

		cancel(recordId: string, cancelReason?: string): Promise<void> {
			return db.transaction("rw", tables, async () => {
				const record = await db.serviceRecords.get(recordId);
				if (!record || record.canceledAt) {
					throw new ValidationError(
						"recordId",
						"Catatan tidak bisa dibatalkan",
					);
				}
				const now = new Date().toISOString();
				await db.serviceRecords.update(recordId, {
					canceledAt: now,
					cancelReason,
					updatedAt: now,
				});
				await db.odometerLogs
					.where({ serviceRecordId: recordId })
					.modify({ voidedAt: now });
			});
		},
	};
}
