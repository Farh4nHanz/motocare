import type { MaintenanceRule } from "@/domain/entities/maintenance-rule";
import type { MotoCareDatabase } from "@/infrastructure/database/db";

export function createMaintenanceRuleRepository(db: MotoCareDatabase) {
	return {
		findById: (id: MaintenanceRule["id"]) => db.maintenanceRules.get(id),
	};
}
