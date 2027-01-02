import "fake-indexeddb/auto";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	exportBackup,
	parseBackup,
	restoreBackup,
} from "@/infrastructure/backup/backup";
import { MotoCareDatabase } from "@/infrastructure/database/db";

describe("backup", () => {
	let db: MotoCareDatabase;
	beforeEach(() => {
		db = new MotoCareDatabase(`test-${crypto.randomUUID()}`);
	});
	afterEach(() => db.delete());

	const change = () => db.settings.update("app", { defaultWarningKm: 999 });

	it("memulihkan data hasil ekspor", async () => {
		const json = JSON.stringify(await exportBackup(db));
		await change();
		await restoreBackup(db, parseBackup(json));
		expect((await db.settings.get("app"))?.defaultWarningKm).toBe(300);
	});

	it("menolak file rusak dan relasi yang putus", async () => {
		expect(() => parseBackup("bukan json")).toThrow("JSON");
		const backup = await exportBackup(db);
		backup.data.components.push({
			id: "c",
			motorcycleId: "tidak-ada",
			name: "x",
			category: "engine",
			isActive: true,
			createdAt: "",
			updatedAt: "",
		});
		expect(() => parseBackup(JSON.stringify(backup))).toThrow("Relasi");
	});

	it("mempertahankan data lama jika restore gagal", async () => {
		const backup = await exportBackup(db);
		await change();
		backup.data.settings.push(...backup.data.settings);
		await expect(restoreBackup(db, backup)).rejects.toThrow();
		expect((await db.settings.get("app"))?.defaultWarningKm).toBe(999);
	});
});
