import Dexie, { type EntityTable } from "dexie";
import type { Component } from "@/domain/entities/component";
import type { MaintenanceRule } from "@/domain/entities/maintenance-rule";
import type { Motorcycle } from "@/domain/entities/motorcycle";
import type { OdometerLog } from "@/domain/entities/odometer-log";
import type { ServiceItem } from "@/domain/entities/service-item";
import type { ServiceRecord } from "@/domain/entities/service-record";
import type { Settings } from "@/domain/entities/settings";

export class MotoCareDatabase extends Dexie {
	motorcycles!: EntityTable<Motorcycle, "id">;
	components!: EntityTable<Component, "id">;
	maintenanceRules!: EntityTable<MaintenanceRule, "id">;
	odometerLogs!: EntityTable<OdometerLog, "id">;
	serviceRecords!: EntityTable<ServiceRecord, "id">;
	serviceItems!: EntityTable<ServiceItem, "id">;
	settings!: EntityTable<Settings, "id">;

	constructor(name = "MotoCareDB") {
		super(name);

		// Boolean bukan key IndexedDB yang valid, jadi isActive tidak diindeks.
		this.version(1).stores({
			motorcycles: "id",
			components: "id, motorcycleId, [motorcycleId+name]",
			maintenanceRules: "id, componentId, seriesId, &[seriesId+version]",
			odometerLogs:
				"id, motorcycleId, serviceRecordId, [motorcycleId+readingDate]",
			serviceRecords:
				"id, motorcycleId, serviceDate, [motorcycleId+serviceDate]",
			serviceItems: "id, serviceRecordId, componentId, maintenanceRuleId",
			settings: "id",
		});

		this.on("populate", (tx) => {
			tx.table<Settings>("settings").add({
				id: "app",
				currency: "IDR",
				defaultWarningKm: 300,
				defaultWarningDays: 14,
				updatedAt: new Date().toISOString(),
			});
		});
	}
}

export const db = new MotoCareDatabase();
