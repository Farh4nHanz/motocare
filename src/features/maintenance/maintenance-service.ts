import { calculateMaintenanceOverview } from "@/domain/calculations/maintenance";
import type { Component, ComponentCategory } from "@/domain/entities/component";
import type {
	MaintenanceAction,
	MaintenanceRule,
} from "@/domain/entities/maintenance-rule";
import type { Motorcycle } from "@/domain/entities/motorcycle";
import { assertDate, ValidationError } from "@/domain/validators/common";
import { currentReading } from "@/domain/validators/odometer";
import { loadOdometerContext } from "@/features/odometer/load-odometer-context";
import type { MotoCareDatabase } from "@/infrastructure/database/db";
import { createComponentRepository } from "@/infrastructure/repositories/component-repository";
import { createMaintenanceRuleRepository } from "@/infrastructure/repositories/maintenance-rule-repository";
import { createServiceRecordRepository } from "@/infrastructure/repositories/service-record-repository";
import { createSettingsRepository } from "@/infrastructure/repositories/settings-repository";

export interface NewRule {
	motorcycleId: Motorcycle["id"];
	componentName: string;
	category: ComponentCategory;
	actionType: MaintenanceAction;
	intervalKm?: number;
	intervalMonths?: number;
	firstDueKm?: number;
	firstDueDate?: string;
	document: string;
}

const STATUS_ORDER = ["overdue", "due", "upcoming", "not_configured", "normal"];

function assertTriggers(input: NewRule) {
	if (!input.intervalKm && !input.intervalMonths) {
		throw new ValidationError("intervalKm", "Isi interval km atau bulan");
	}
	if (input.intervalKm && input.firstDueKm === undefined) {
		throw new ValidationError("firstDueKm", "Isi target awal kilometer");
	}
	if (input.intervalMonths && !input.firstDueDate) {
		throw new ValidationError("firstDueDate", "Isi target awal tanggal");
	}
	if (input.firstDueDate) assertDate("firstDueDate", input.firstDueDate);
}

export function createMaintenanceService(db: MotoCareDatabase) {
	const components = createComponentRepository(db);
	const rules = createMaintenanceRuleRepository(db);
	const services = createServiceRecordRepository(db);
	const settings = createSettingsRepository(db);

	return {
		createRule(input: NewRule, today: string): Promise<MaintenanceRule> {
			return db.transaction(
				"rw",
				[db.components, db.maintenanceRules],
				async () => {
					assertTriggers(input);
					const name = input.componentName.trim();
					const existing = await components.listByMotorcycle(
						input.motorcycleId,
					);
					let component = existing.find(
						(item) => item.name.toLowerCase() === name.toLowerCase(),
					);
					const now = new Date().toISOString();

					if (component) {
						const current = await rules.listByComponents([component.id]);
						const duplicate = current.some(
							(rule) => rule.isActive && rule.actionType === input.actionType,
						);
						if (duplicate) {
							throw new ValidationError(
								"actionType",
								"Aturan tindakan ini sudah ada",
							);
						}
					} else {
						component = {
							id: crypto.randomUUID(),
							motorcycleId: input.motorcycleId,
							name,
							category: input.category,
							isActive: true,
							createdAt: now,
							updatedAt: now,
						} satisfies Component;
						await components.add(component);
					}

					const rule: MaintenanceRule = {
						id: crypto.randomUUID(),
						componentId: component.id,
						seriesId: crypto.randomUUID(),
						version: 1,
						name: `${name} - ${input.actionType}`,
						actionType: input.actionType,
						intervalKm: input.intervalKm,
						intervalMonths: input.intervalMonths,
						firstDueKm: input.firstDueKm,
						firstDueDate: input.firstDueDate,
						source: { document: input.document },
						effectiveFrom: today,
						isActive: true,
						createdAt: now,
						updatedAt: now,
					};
					await rules.add(rule);
					return rule;
				},
			);
		},

		/** Status setiap aturan aktif, yang paling mendesak lebih dulu. */
		async getOverview(motorcycleId: Motorcycle["id"], today: string) {
			const { motorcycle, logs } = await loadOdometerContext(db, motorcycleId);
			const list = await components.listByMotorcycle(motorcycleId);
			const ids = list.map((item) => item.id);
			const allRules = await rules.listByComponents(ids);
			const preference = await settings.get();
			const results = calculateMaintenanceOverview({
				rules: allRules,
				items: await services.listItemsByComponents(ids),
				records: await services.listByMotorcycle(motorcycleId),
				currentKm: currentReading(motorcycle, logs).odometer,
				today,
				defaults: {
					warningKm: preference?.defaultWarningKm,
					warningDays: preference?.defaultWarningDays,
				},
			});

			return results
				.flatMap((result) => {
					const component = list.find((item) => item.id === result.componentId);
					const rule = allRules.find((item) => item.id === result.ruleId);
					return component?.isActive && rule
						? [{ ...result, component, actionType: rule.actionType }]
						: [];
				})
				.sort(
					(a, b) =>
						STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status),
				);
		},
	};
}
