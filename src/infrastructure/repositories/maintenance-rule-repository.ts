import type { MaintenanceRule } from "@/domain/entities/maintenance-rule";
import type { MotoCareDatabase } from "@/infrastructure/database/db";

export function createMaintenanceRuleRepository(db: MotoCareDatabase) {
	return {
		add: (rule: MaintenanceRule) => db.maintenanceRules.add(rule),
		listByComponents: (ids: MaintenanceRule["componentId"][]) =>
			db.maintenanceRules.where("componentId").anyOf(ids).toArray(),
		findById: (id: MaintenanceRule["id"]) => db.maintenanceRules.get(id),
	};
}
