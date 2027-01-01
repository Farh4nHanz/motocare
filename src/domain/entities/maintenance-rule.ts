import type { Component } from "@/domain/entities/component";

export type MaintenanceAction = "inspect" | "clean" | "adjust" | "replace";

export interface MaintenanceRule {
	id: string;
	componentId: Component["id"];
	seriesId: string;
	version: number;
	supersedesRuleId?: MaintenanceRule["id"];
	alsoResetsSeriesIds?: MaintenanceRule["seriesId"][]; // hanya untuk "replace"
	name: string;
	actionType: MaintenanceAction;
	firstDueKm?: number;
	firstDueDate?: string;
	intervalKm?: number;
	intervalMonths?: number;
	warningKm?: number;
	warningDays?: number;
	source: {
		document: string;
		page?: number;
		revision?: string;
		url?: string;
	};
	effectiveFrom: string;
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}
