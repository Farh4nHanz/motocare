import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createMaintenanceService } from "@/features/maintenance/maintenance-service";
import { createMotorcycleService } from "@/features/motorcycle/motorcycle-service";
import { MotoCareDatabase } from "@/infrastructure/database/db";

// Interval fiktif khusus test.
const rule = {
	componentName: "Test",
	category: "engine" as const,
	actionType: "inspect" as const,
	intervalKm: 1000,
	firstDueKm: 500,
	document: "test",
};

describe("aturan perawatan", () => {
	let db: MotoCareDatabase;
	let motorcycleId: string;

	beforeEach(async () => {
		db = new MotoCareDatabase(`test-${crypto.randomUUID()}`);
		const motorcycle = await createMotorcycleService(db).create(
			{
				brand: "Test",
				model: "Test",
				variant: "Test",
				year: 2026,
				initialOdometer: 600,
				inServiceDate: "2027-01-01",
				initialReadingDate: "2027-01-02",
			},
			"2027-01-02",
		);
		motorcycleId = motorcycle.id;
	});
	afterEach(() => db.delete());

	it("menampilkan status dari engine", async () => {
		const service = createMaintenanceService(db);
		await service.createRule({ motorcycleId, ...rule }, "2027-01-02");
		const [result] = await service.getOverview(motorcycleId, "2027-01-02");
		expect(result?.status).toBe("overdue");
	});

	it("menolak interval tanpa target awal", async () => {
		await expect(
			createMaintenanceService(db).createRule(
				{ motorcycleId, ...rule, firstDueKm: undefined },
				"2027-01-02",
			),
		).rejects.toThrow("target awal");
		expect(await db.components.count()).toBe(0);
	});

	it("memakai ulang komponen dan menolak tindakan ganda", async () => {
		const service = createMaintenanceService(db);
		await service.createRule({ motorcycleId, ...rule }, "2027-01-02");
		await expect(
			service.createRule({ motorcycleId, ...rule }, "2027-01-02"),
		).rejects.toThrow("sudah ada");
		await service.createRule(
			{ motorcycleId, ...rule, actionType: "replace" },
			"2027-01-02",
		);
		expect(await db.components.count()).toBe(1);
	});
});
