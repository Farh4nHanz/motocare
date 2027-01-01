import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { MaintenanceRule } from "@/domain/entities/maintenance-rule";
import { MotoCareDatabase } from "@/infrastructure/database/db";

const rule = (id: string): MaintenanceRule => ({
	id,
	componentId: "c1",
	seriesId: "s1",
	version: 1,
	name: "Contoh",
	actionType: "replace",
	intervalKm: 1000,
	source: { document: "test" },
	effectiveFrom: "2027-01-01",
	isActive: true,
	createdAt: "2027-01-01T00:00:00Z",
	updatedAt: "2027-01-01T00:00:00Z",
});

describe("MotoCareDatabase", () => {
	let db: MotoCareDatabase;

	beforeEach(() => {
		db = new MotoCareDatabase(`test-${crypto.randomUUID()}`);
	});
	afterEach(() => db.delete());

	it("membuat pengaturan default", async () => {
		expect(await db.settings.get("app")).toMatchObject({
			currency: "IDR",
			defaultWarningKm: 300,
			defaultWarningDays: 14,
		});
	});

	it("menolak seriesId + version ganda", async () => {
		await db.maintenanceRules.add(rule("a"));
		await expect(db.maintenanceRules.add(rule("b"))).rejects.toThrow();
	});

	it("membatalkan seluruh transaksi jika satu tulisan gagal", async () => {
		await expect(
			db.transaction("rw", db.maintenanceRules, async () => {
				await db.maintenanceRules.add(rule("a"));
				await db.maintenanceRules.add(rule("b"));
			}),
		).rejects.toThrow();
		expect(await db.maintenanceRules.count()).toBe(0);
	});
});
