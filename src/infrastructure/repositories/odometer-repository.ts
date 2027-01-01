import { ValidationError } from "@/domain/validators/common";
import type { MotoCareDatabase } from "@/infrastructure/database/db";

export async function loadOdometerContext(
	db: MotoCareDatabase,
	motorcycleId: string,
) {
	const motorcycle = await db.motorcycles.get(motorcycleId);
	if (!motorcycle) {
		throw new ValidationError("motorcycleId", "Motor tidak ditemukan");
	}
	const logs = await db.odometerLogs.where({ motorcycleId }).toArray();
	return { motorcycle, logs };
}
