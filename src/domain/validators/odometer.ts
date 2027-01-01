import type { Motorcycle } from "@/domain/entities/motorcycle";
import type { OdometerLog } from "@/domain/entities/odometer-log";
import { assertDate, assertWholeNumber, ValidationError } from "./common";

type Reading = Pick<OdometerLog, "readingDate" | "odometer">;

/** Log yang tidak digantikan dan tidak di-void. */
export function activeLogs(logs: OdometerLog[]): OdometerLog[] {
	const superseded = new Set(logs.map((log) => log.supersedesLogId));
	return logs.filter((log) => !log.voidedAt && !superseded.has(log.id));
}

function readings(motorcycle: Motorcycle, logs: OdometerLog[]): Reading[] {
	const initial = {
		readingDate: motorcycle.initialReadingDate,
		odometer: motorcycle.initialOdometer,
	};
	return [initial, ...activeLogs(logs)];
}

/** Tanggal baca terbaru, lalu angka terbesar. Waktu input diabaikan. */
export function currentReading(
	motorcycle: Motorcycle,
	logs: OdometerLog[],
): Reading {
	return readings(motorcycle, logs).reduce((best, next) => {
		const newer = next.readingDate > best.readingDate;
		const higher =
			next.readingDate === best.readingDate && next.odometer > best.odometer;
		return newer || higher ? next : best;
	});
}

export function assertChronological(
	motorcycle: Motorcycle,
	logs: OdometerLog[],
	candidate: Reading,
): void {
	assertDate("readingDate", candidate.readingDate);
	assertWholeNumber("odometer", candidate.odometer);

	for (const other of readings(motorcycle, logs)) {
		const tooLow =
			other.readingDate < candidate.readingDate &&
			candidate.odometer < other.odometer;
		const tooHigh =
			other.readingDate > candidate.readingDate &&
			candidate.odometer > other.odometer;
		if (tooLow || tooHigh) {
			throw new ValidationError(
				"odometer",
				`${tooLow ? "Minimal" : "Maksimal"} ${other.odometer} km (dibaca ${other.readingDate})`,
			);
		}
	}
}
