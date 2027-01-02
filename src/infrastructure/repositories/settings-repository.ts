import type { Settings } from "@/domain/entities/settings";
import type { MotoCareDatabase } from "@/infrastructure/database/db";

export function createSettingsRepository(db: MotoCareDatabase) {
	return {
		get: () => db.settings.get("app"),
		save: (settings: Settings) => db.settings.put(settings),
	};
}
