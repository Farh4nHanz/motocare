import type { Component } from "@/domain/entities/component";
import type {
	MaintenanceAction,
	MaintenanceRule,
} from "@/domain/entities/maintenance-rule";
import type { ServiceRecord } from "@/domain/entities/service-record";

export interface ServiceItem {
	id: string;
	serviceRecordId: ServiceRecord["id"];
	componentId: Component["id"];
	maintenanceRuleId?: MaintenanceRule["id"];
	actionType: MaintenanceAction;
	partCost: number; // integer Rupiah
	notes?: string;
	createdAt: string;
	canceledAt?: string;
	cancelReason?: string;
}
