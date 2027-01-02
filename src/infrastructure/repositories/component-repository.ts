import type { Component } from "@/domain/entities/component";
import type { MotoCareDatabase } from "@/infrastructure/database/db";

export function createComponentRepository(db: MotoCareDatabase) {
	return {
		add: (component: Component) => db.components.add(component),
		listByMotorcycle: (motorcycleId: Component["motorcycleId"]) =>
			db.components.where({ motorcycleId }).toArray(),
		findById: (id: Component["id"]) => db.components.get(id),
	};
}
