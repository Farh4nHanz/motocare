import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createMotorcycleService } from "@/features/motorcycle/motorcycle-service";
import { MotoCareDatabase } from "@/infrastructure/database/db";
import { motorcycleSchema, readingSchema } from "@/schemas/forms";

const input = {
	brand: "Test",
	model: "Test",
	variant: "Test",
	year: 2026,
	initialOdometer: 100,
	inServiceDate: "2027-01-01",
	initialReadingDate: "2027-01-02",
};

describe("data motor", () => {
	let db: MotoCareDatabase;
	beforeEach(() => {
		db = new MotoCareDatabase(`test-${crypto.randomUUID()}`);
	});
	afterEach(() => db.delete());

	it("hanya menerima satu motor aktif", async () => {
		const service = createMotorcycleService(db);
		await service.create(input, "2027-01-02");
		await expect(service.create(input, "2027-01-02")).rejects.toThrow(
			"sudah ada",
		);
	});

	it("menolak tanggal baca di masa depan", async () => {
		await expect(
			createMotorcycleService(db).create(input, "2027-01-01"),
		).rejects.toThrow("masa depan");
	});

	it("tidak menganggap isian odometer kosong sebagai 0", () => {
		const result = motorcycleSchema.safeParse({
			...input,
			year: "2026",
			initialOdometer: "",
		});
		expect(result.success).toBe(false);
	});

	it("menolak odometer minus", () => {
		const result = readingSchema.safeParse({
			odometer: "-5",
			readingDate: "2027-01-01",
		});

		expect(result.error?.issues.map((issue) => issue.message)).toEqual([
			"Odometer tidak boleh minus",
		]);
	});
});
