import type { OdometerLog } from "@/domain/entities/odometer-log";
import { ValidationError } from "@/domain/validators/common";
import {
	activeLogs,
	assertChronological,
	currentReading,
} from "@/domain/validators/odometer";
import type { MotoCareDatabase } from "@/infrastructure/database/db";
import { createOdometerRepository } from "@/infrastructure/repositories/odometer-repository";
import { loadOdometerContext } from "./load-odometer-context";

interface ReadingInput {
	motorcycleId: string;
	odometer: number;
	readingDate: string;
	notes?: string;
}

export function createOdometerService(db: MotoCareDatabase) {
	const odometerLogs = createOdometerRepository(db);
	const tables = [db.motorcycles, db.odometerLogs];

	return {
		async getCurrent(motorcycleId: string): Promise<number> {
			const { motorcycle, logs } = await loadOdometerContext(db, motorcycleId);
			return currentReading(motorcycle, logs).odometer;
		},

		addReading(input: ReadingInput): Promise<OdometerLog> {
			return db.transaction("rw", tables, async () => {
				const { motorcycle, logs } = await loadOdometerContext(
					db,
					input.motorcycleId,
				);
				assertChronological(motorcycle, logs, input);
				const log: OdometerLog = {
					...input,
					id: crypto.randomUUID(),
					source: "manual",
					createdAt: new Date().toISOString(),
				};
				await odometerLogs.add(log);
				return log;
			});
		},

		correctReading(
			logId: string,
			change: {
				odometer: number;
				readingDate?: string;
				correctionReason: string;
			},
		): Promise<OdometerLog> {
			return db.transaction("rw", tables, async () => {
				const target = await odometerLogs.findById(logId);
				if (!target) {
					throw new ValidationError("logId", "Catatan tidak ditemukan");
				}
				const { motorcycle, logs } = await loadOdometerContext(
					db,
					target.motorcycleId,
				);
				if (!activeLogs(logs).some((log) => log.id === logId)) {
					throw new ValidationError("logId", "Catatan sudah tidak aktif");
				}
				if (target.source === "service") {
					throw new ValidationError("logId", "Ubah lewat catatan servisnya");
				}
				if (!change.correctionReason.trim()) {
					throw new ValidationError("correctionReason", "Alasan wajib diisi");
				}
				const log: OdometerLog = {
					...target,
					...change,
					readingDate: change.readingDate ?? target.readingDate,
					id: crypto.randomUUID(),
					supersedesLogId: target.id,
					createdAt: new Date().toISOString(),
				};
				assertChronological(
					motorcycle,
					activeLogs(logs).filter((item) => item.id !== logId),
					log,
				);
				await odometerLogs.add(log);
				return log;
			});
		},
	};
}
