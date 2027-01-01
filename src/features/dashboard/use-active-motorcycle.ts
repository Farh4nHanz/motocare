import { useLiveQuery } from "dexie-react-hooks";
import { activeLogs, currentReading } from "@/domain/validators/odometer";
import { db } from "@/infrastructure/database/db";
import { createMotorcycleRepository } from "@/infrastructure/repositories/motorcycle-repository";
import { createOdometerRepository } from "@/infrastructure/repositories/odometer-repository";

const motorcycles = createMotorcycleRepository(db);
const odometerLogs = createOdometerRepository(db);

/** undefined = memuat, null = belum ada motor. */
export function useActiveMotorcycle() {
	return useLiveQuery(async () => {
		const motorcycle = await motorcycles.findActive();
		if (!motorcycle) return null;
		const logs = await odometerLogs.listByMotorcycle(motorcycle.id);
		return {
			motorcycle,
			current: currentReading(motorcycle, logs),
			history: activeLogs(logs).sort(
				(a, b) =>
					b.readingDate.localeCompare(a.readingDate) || b.odometer - a.odometer,
			),
		};
	});
}
