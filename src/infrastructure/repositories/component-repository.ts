import type { Component } from "@/domain/entities/component";
import type { MotoCareDatabase } from "@/infrastructure/database/db";

export function createComponentRepository(db: MotoCareDatabase) {
	return {
		findById: (id: Component["id"]) => db.components.get(id),
	};
}
