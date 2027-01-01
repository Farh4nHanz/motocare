import type { Motorcycle } from "@/domain/entities/motorcycle";

export type ComponentCategory =
	| "engine"
	| "transmission"
	| "braking"
	| "electrical"
	| "tires"
	| "other";

export interface Component {
	id: string;
	motorcycleId: Motorcycle["id"];
	name: string;
	category: ComponentCategory;
	description?: string;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}
