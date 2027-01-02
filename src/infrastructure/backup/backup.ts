import { ValidationError } from "@/domain/validators/common";
import type { MotoCareDatabase } from "@/infrastructure/database/db";
import { type Backup, backupSchema } from "@/schemas/backup";

const invalid = (message: string) => new ValidationError("backup", message);

export async function exportBackup(db: MotoCareDatabase): Promise<Backup> {
	return db.transaction("r", db.tables, async () => {
		const entries = await Promise.all(
			db.tables.map(async (table) => [table.name, await table.toArray()]),
		);
		return backupSchema.parse({
			app: "motocare",
			formatVersion: 1,
			exportedAt: new Date().toISOString(),
			data: Object.fromEntries(entries),
		});
	});
}

function assertRelations({ data }: Backup) {
	const ids = (rows: { id: string }[]) => new Set(rows.map((row) => row.id));
	const motorcycles = ids(data.motorcycles);
	const components = ids(data.components);
	const rules = ids(data.maintenanceRules);
	const records = ids(data.serviceRecords);

	const broken =
		data.components.some((row) => !motorcycles.has(row.motorcycleId)) ||
		data.maintenanceRules.some((row) => !components.has(row.componentId)) ||
		data.odometerLogs.some(
			(row) =>
				!motorcycles.has(row.motorcycleId) ||
				(row.serviceRecordId !== undefined &&
					!records.has(row.serviceRecordId)),
		) ||
		data.serviceRecords.some((row) => !motorcycles.has(row.motorcycleId)) ||
		data.serviceItems.some(
			(row) =>
				!records.has(row.serviceRecordId) ||
				!components.has(row.componentId) ||
				(row.maintenanceRuleId !== undefined &&
					!rules.has(row.maintenanceRuleId)),
		);
	if (broken) throw invalid("Relasi data di file backup rusak");
	if (data.motorcycles.filter((row) => row.isActive).length > 1) {
		throw invalid("Ada lebih dari satu motor aktif");
	}
}

export function parseBackup(json: string): Backup {
	let raw: unknown;
	try {
		raw = JSON.parse(json);
	} catch {
		throw invalid("File bukan JSON yang valid");
	}
	const parsed = backupSchema.safeParse(raw);
	if (!parsed.success) throw invalid("File bukan backup MotoCare yang valid");
	assertRelations(parsed.data);
	return parsed.data;
}

/** Mengganti seluruh data. Jika satu tulisan gagal, data lama tetap utuh. */
export function restoreBackup(db: MotoCareDatabase, backup: Backup) {
	return db.transaction("rw", db.tables, async () => {
		for (const table of db.tables) {
			await table.clear();
			await table.bulkAdd(backup.data[table.name as keyof Backup["data"]]);
		}
	});
}
