import type { OdometerLog } from "@/domain/entities/odometer-log";
import type { MotoCareDatabase } from "@/infrastructure/database/db";

export function createOdometerRepository(db: MotoCareDatabase) {
	return {
		findById: (id: OdometerLog["id"]) => db.odometerLogs.get(id),
		listByMotorcycle: (motorcycleId: OdometerLog["motorcycleId"]) =>
			db.odometerLogs.where({ motorcycleId }).toArray(),
		add: (log: OdometerLog) => db.odometerLogs.add(log),
		voidByServiceRecord: (
			serviceRecordId: NonNullable<OdometerLog["serviceRecordId"]>,
			voidedAt: string,
		) => db.odometerLogs.where({ serviceRecordId }).modify({ voidedAt }),
	};
}
