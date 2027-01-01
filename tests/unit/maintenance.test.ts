import { describe, expect, it } from "vitest";
import {
	evaluateRule,
	type MaintenanceContext,
} from "@/domain/calculations/maintenance";
import type { MaintenanceRule } from "@/domain/entities/maintenance-rule";
import type { ServiceItem } from "@/domain/entities/service-item";
import type { ServiceRecord } from "@/domain/entities/service-record";

// Interval fiktif khusus test, bukan dari buku pedoman.
const rule = (over: Partial<MaintenanceRule> = {}): MaintenanceRule => ({
	id: "r1",
	componentId: "c1",
	seriesId: "inspect",
	version: 1,
	name: "Test",
	actionType: "inspect",
	intervalKm: 4000,
	firstDueKm: 5000,
	source: { document: "test" },
	effectiveFrom: "2027-01-01",
	isActive: true,
	createdAt: "",
	updatedAt: "",
	...over,
});

const record = (over: Partial<ServiceRecord> = {}): ServiceRecord => ({
	id: "s1",
	motorcycleId: "m1",
	odometer: 5500,
	serviceDate: "2027-01-31",
	laborCost: 0,
	createdAt: "",
	updatedAt: "",
	...over,
});

const item = (over: Partial<ServiceItem> = {}): ServiceItem => ({
	id: "i1",
	serviceRecordId: "s1",
	componentId: "c1",
	maintenanceRuleId: "r1",
	actionType: "inspect",
	partCost: 0,
	createdAt: "",
	...over,
});

const context = (
	over: Partial<MaintenanceContext> = {},
): MaintenanceContext => ({
	rules: [rule()],
	items: [],
	records: [],
	currentKm: 1000,
	today: "2027-02-01",
	defaults: { warningKm: 300, warningDays: 14 },
	...over,
});

describe("evaluateRule", () => {
	it.each([
		[4699, "normal"],
		[4700, "upcoming"],
		[5000, "due"],
		[5001, "overdue"],
	])("odometer %i menghasilkan %s", (currentKm, status) => {
		expect(evaluateRule(rule(), context({ currentKm })).status).toBe(status);
	});

	it("ambang 0 pada aturan mengalahkan default", () => {
		const result = evaluateRule(
			rule({ warningKm: 0 }),
			context({ currentKm: 4999 }),
		);
		expect(result.status).toBe("normal");
	});

	it("trigger waktu bisa overdue walau kilometer normal", () => {
		const both = rule({ intervalMonths: 1, firstDueDate: "2027-01-31" });
		expect(evaluateRule(both, context()).status).toBe("overdue");
	});

	it("interval tanpa anchor atau target tidak boleh tampil normal", () => {
		const result = evaluateRule(rule({ intervalMonths: 6 }), context());
		expect(result.time.status).toBe("not_configured");
		expect(result.status).toBe("not_configured");
	});

	it("jadwal dihitung dari servis aktual", () => {
		const result = evaluateRule(
			rule({ intervalMonths: 1 }),
			context({ items: [item()], records: [record()] }),
		);
		expect(result.kilometer.nextDue).toBe(9500);
		expect(result.time.nextDue).toBe("2027-02-28");
	});

	it("mengabaikan item atau record yang dibatalkan", () => {
		const canceled = [
			context({ items: [item({ canceledAt: "x" })], records: [record()] }),
			context({ items: [item()], records: [record({ canceledAt: "x" })] }),
		];
		for (const input of canceled) {
			expect(evaluateRule(rule(), input).kilometer.nextDue).toBe(5000);
		}
	});

	it("replace mereset series yang terdaftar saja", () => {
		const replace = (alsoResetsSeriesIds: string[]) =>
			context({
				rules: [
					rule(),
					rule({
						id: "r2",
						seriesId: "replace",
						actionType: "replace",
						alsoResetsSeriesIds,
					}),
				],
				items: [item({ maintenanceRuleId: "r2", actionType: "replace" })],
				records: [record()],
			});
		const due = (input: MaintenanceContext) =>
			evaluateRule(rule(), input).kilometer.nextDue;
		expect(due(replace(["inspect"]))).toBe(9500);
		expect(due(replace([]))).toBe(5000);
	});

	it("versi baru memakai riwayat series yang sama", () => {
		const next = rule({ id: "r2", version: 2, intervalKm: 2000 });
		const result = evaluateRule(
			next,
			context({
				rules: [rule({ isActive: false }), next],
				items: [item()],
				records: [record()],
			}),
		);
		expect(result.kilometer.nextDue).toBe(7500);
	});
});
