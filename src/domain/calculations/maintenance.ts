import type { MaintenanceRule } from "@/domain/entities/maintenance-rule";
import type { ServiceItem } from "@/domain/entities/service-item";
import type { ServiceRecord } from "@/domain/entities/service-record";
import { addMonths } from "./add-months";

export type MaintenanceStatus =
	| "not_configured"
	| "normal"
	| "upcoming"
	| "due"
	| "overdue";
export type TriggerStatus = MaintenanceStatus | "not_applicable";

export interface MaintenanceResult {
	ruleId: MaintenanceRule["id"];
	seriesId: MaintenanceRule["seriesId"];
	componentId: MaintenanceRule["componentId"];
	status: MaintenanceStatus;
	kilometer: {
		status: TriggerStatus;
		current?: number;
		nextDue?: number;
		remaining?: number;
	};
	time: {
		status: TriggerStatus;
		current?: string;
		nextDue?: string;
		remainingDays?: number;
	};
}

export interface MaintenanceContext {
	/** Semua versi aturan, aktif maupun tidak. */
	rules: MaintenanceRule[];
	items: ServiceItem[];
	records: ServiceRecord[];
	currentKm: number;
	today: string; // YYYY-MM-DD
	defaults: { warningKm?: number; warningDays?: number };
}

// Urutan menentukan prioritas status akhir.
const PRIORITY: MaintenanceStatus[] = [
	"overdue",
	"due",
	"upcoming",
	"not_configured",
	"normal",
];

const toDays = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86_400_000;

/** Servis valid terakhir yang mereset siklus aturan ini. */
export function getMaintenanceAnchor(
	rule: MaintenanceRule,
	{ rules, items, records }: MaintenanceContext,
): ServiceRecord | undefined {
	const rulesById = new Map(rules.map((item) => [item.id, item]));
	const recordsById = new Map(records.map((item) => [item.id, item]));
	let anchor: ServiceRecord | undefined;

	for (const item of items) {
		if (item.canceledAt || item.componentId !== rule.componentId) continue;
		const done = rulesById.get(item.maintenanceRuleId ?? "");
		if (!done || done.actionType !== item.actionType) continue;
		const resets =
			done.actionType === "replace" &&
			done.alsoResetsSeriesIds?.includes(rule.seriesId);
		if (done.seriesId !== rule.seriesId && !resets) continue;

		const record = recordsById.get(item.serviceRecordId);
		if (!record || record.canceledAt) continue;
		const later =
			!anchor ||
			record.serviceDate > anchor.serviceDate ||
			(record.serviceDate === anchor.serviceDate &&
				record.odometer > anchor.odometer);
		if (later) anchor = record;
	}
	return anchor;
}

function statusFor(remaining: number, warning = 0): MaintenanceStatus {
	if (remaining < 0) return "overdue";
	if (remaining === 0) return "due";
	return remaining <= warning ? "upcoming" : "normal";
}

function nextDue<T>(
	anchorDue: T | undefined,
	firstDue: T | undefined,
	hasAnchor: boolean,
	hasInterval: boolean,
): { value?: T; missing: TriggerStatus } {
	if (hasAnchor) return { value: anchorDue, missing: "not_applicable" };
	return {
		value: firstDue,
		missing: hasInterval ? "not_configured" : "not_applicable",
	};
}

export function evaluateRule(
	rule: MaintenanceRule,
	context: MaintenanceContext,
): MaintenanceResult {
	const anchor = getMaintenanceAnchor(rule, context);
	const { currentKm, today, defaults } = context;
	const { intervalKm, intervalMonths } = rule;

	const km = nextDue(
		anchor && intervalKm !== undefined
			? anchor.odometer + intervalKm
			: undefined,
		rule.firstDueKm,
		anchor !== undefined,
		intervalKm !== undefined,
	);
	const time = nextDue(
		anchor && intervalMonths !== undefined
			? addMonths(anchor.serviceDate, intervalMonths)
			: undefined,
		rule.firstDueDate,
		anchor !== undefined,
		intervalMonths !== undefined,
	);

	const kilometer: MaintenanceResult["kilometer"] = { status: km.missing };
	if (km.value !== undefined) {
		const remaining = km.value - currentKm;
		Object.assign(kilometer, {
			status: statusFor(remaining, rule.warningKm ?? defaults.warningKm),
			current: currentKm,
			nextDue: km.value,
			remaining,
		});
	}

	const byTime: MaintenanceResult["time"] = { status: time.missing };
	if (time.value !== undefined) {
		const remainingDays = toDays(time.value) - toDays(today);
		Object.assign(byTime, {
			status: statusFor(
				remainingDays,
				rule.warningDays ?? defaults.warningDays,
			),
			current: today,
			nextDue: time.value,
			remainingDays,
		});
	}

	const status =
		PRIORITY.find(
			(level) => level === kilometer.status || level === byTime.status,
		) ?? "not_configured";

	return {
		ruleId: rule.id,
		seriesId: rule.seriesId,
		componentId: rule.componentId,
		status,
		kilometer,
		time: byTime,
	};
}

export function calculateMaintenanceOverview(
	context: MaintenanceContext,
): MaintenanceResult[] {
	return context.rules
		.filter((rule) => rule.isActive)
		.map((rule) => evaluateRule(rule, context));
}
