import type { MotoCareDatabase } from "@/infrastructure/database/db";

export function createSettingsRepository(db: MotoCareDatabase) {
	return { get: () => db.settings.get("app") };
}
