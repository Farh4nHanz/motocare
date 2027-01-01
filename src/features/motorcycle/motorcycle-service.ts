import type { Motorcycle } from "@/domain/entities/motorcycle";
import { assertDate, ValidationError } from "@/domain/validators/common";
import type { MotoCareDatabase } from "@/infrastructure/database/db";
import { createMotorcycleRepository } from "@/infrastructure/repositories/motorcycle-repository";

export type NewMotorcycle = Omit<
	Motorcycle,
	"id" | "isActive" | "createdAt" | "updatedAt"
>;

export function createMotorcycleService(db: MotoCareDatabase) {
	const motorcycles = createMotorcycleRepository(db);

	return {
		create(input: NewMotorcycle, today: string): Promise<Motorcycle> {
			return db.transaction("rw", db.motorcycles, async () => {
				assertDate("inServiceDate", input.inServiceDate);
				assertDate("initialReadingDate", input.initialReadingDate);
				if (input.initialReadingDate > today) {
					throw new ValidationError(
						"initialReadingDate",
						"Tidak boleh di masa depan",
					);
				}
				if (input.inServiceDate > input.initialReadingDate) {
					throw new ValidationError(
						"inServiceDate",
						"Tidak boleh setelah tanggal baca odometer",
					);
				}
				if (await motorcycles.findActive()) {
					throw new ValidationError("form", "Data motor sudah ada");
				}
				const now = new Date().toISOString();
				const motorcycle: Motorcycle = {
					...input,
					id: crypto.randomUUID(),
					isActive: true,
					createdAt: now,
					updatedAt: now,
				};
				await motorcycles.add(motorcycle);
				return motorcycle;
			});
		},
	};
}
