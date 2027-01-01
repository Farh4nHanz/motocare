import type { Motorcycle } from "@/domain/entities/motorcycle";
import type { MotoCareDatabase } from "@/infrastructure/database/db";

export function createMotorcycleRepository(db: MotoCareDatabase) {
	return {
		findById: (id: Motorcycle["id"]) => db.motorcycles.get(id),
		findActive: () => db.motorcycles.filter((item) => item.isActive).first(),
		add: (motorcycle: Motorcycle) => db.motorcycles.add(motorcycle),
	};
}
