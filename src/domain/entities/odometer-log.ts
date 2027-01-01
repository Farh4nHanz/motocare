import type { Motorcycle } from "@/domain/entities/motorcycle";
import type { ServiceRecord } from "@/domain/entities/service-record";

export interface OdometerLog {
	id: string;
	motorcycleId: Motorcycle["id"];
	odometer: number;
	readingDate: string; // YYYY-MM-DD
	source: "manual" | "service";
	serviceRecordId?: ServiceRecord["id"]; // wajib jika source = "service"
	notes?: string;
	supersedesLogId?: OdometerLog["id"];
	correctionReason?: string;
	voidedAt?: string;
	createdAt: string;
}
