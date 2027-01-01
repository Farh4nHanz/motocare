import type { Motorcycle } from "@/domain/entities/motorcycle";

export interface ServiceRecord {
	id: string;
	motorcycleId: Motorcycle["id"];
	odometer: number;
	serviceDate: string; // YYYY-MM-DD
	serviceLocation?: string;
	laborCost: number; // integer Rupiah
	notes?: string;
	createdAt: string;
	updatedAt: string;
	canceledAt?: string;
	cancelReason?: string;
}
