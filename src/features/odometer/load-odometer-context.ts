import type { Motorcycle } from "@/domain/entities/motorcycle";
import { ValidationError } from "@/domain/validators/common";
import type { MotoCareDatabase } from "@/infrastructure/database/db";
import { createMotorcycleRepository } from "@/infrastructure/repositories/motorcycle-repository";
import { createOdometerRepository } from "@/infrastructure/repositories/odometer-repository";

export async function loadOdometerContext(
	db: MotoCareDatabase,
	motorcycleId: Motorcycle["id"],
) {
	const motorcycle =
		await createMotorcycleRepository(db).findById(motorcycleId);
	if (!motorcycle) {
		throw new ValidationError("motorcycleId", "Motor tidak ditemukan");
	}
	const logs =
		await createOdometerRepository(db).listByMotorcycle(motorcycleId);
	return { motorcycle, logs };
}
