import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createOdometerService } from "@/features/odometer/odometer-service";
import { createServiceRecordService } from "@/features/service-history/service-record-service";
import { MotoCareDatabase } from "@/infrastructure/database/db";

// Data fiktif khusus test.
const stamp = "2027-01-01T00:00:00Z";
const input = {
	motorcycleId: "m1",
	odometer: 1500,
	serviceDate: "2027-02-01",
	laborCost: 0,
	items: [{ componentId: "c1", actionType: "replace" as const, partCost: 0 }],
};

describe("service record dan odometer", () => {
	let db: MotoCareDatabase;
	let odometer: ReturnType<typeof createOdometerService>;
	let services: ReturnType<typeof createServiceRecordService>;

	beforeEach(async () => {
		db = new MotoCareDatabase(`test-${crypto.randomUUID()}`);
		odometer = createOdometerService(db);
		services = createServiceRecordService(db);
		await db.motorcycles.add({
			id: "m1",
			brand: "Test",
			model: "Test",
			variant: "Test",
			year: 2026,
			initialOdometer: 1000,
			inServiceDate: "2026-01-01",
			initialReadingDate: "2027-01-01",
			isActive: true,
			createdAt: stamp,
			updatedAt: stamp,
		});
		await db.components.add({
			id: "c1",
			motorcycleId: "m1",
			name: "Test",
			category: "engine",
			isActive: true,
			createdAt: stamp,
			updatedAt: stamp,
		});
	});
	afterEach(() => db.delete());

	it("servis memperbarui odometer, pembatalan mengembalikannya", async () => {
		const record = await services.create(input);
		expect(await odometer.getCurrent("m1")).toBe(1500);
		await services.cancel(record.id);
		expect(await odometer.getCurrent("m1")).toBe(1000);
	});

	it("tidak menyimpan apa pun jika item tidak valid", async () => {
		const bad = { ...input.items[0], componentId: "x" };
		await expect(services.create({ ...input, items: [bad] })).rejects.toThrow(
			"Komponen",
		);
		expect(await db.serviceRecords.count()).toBe(0);
		expect(await db.odometerLogs.count()).toBe(0);
	});

	it("menolak odometer yang melanggar kronologi", async () => {
		await expect(services.create({ ...input, odometer: 900 })).rejects.toThrow(
			"Minimal 1000",
		);
	});

	it("koreksi menggantikan catatan lama", async () => {
		const log = await odometer.addReading({
			motorcycleId: "m1",
			odometer: 5000,
			readingDate: "2027-03-01",
		});
		await odometer.correctReading(log.id, {
			odometer: 2000,
			correctionReason: "Salah ketik",
		});
		expect(await odometer.getCurrent("m1")).toBe(2000);
		await expect(
			odometer.correctReading(log.id, {
				odometer: 2100,
				correctionReason: "Ulang",
			}),
		).rejects.toThrow("tidak aktif");
	});
});
