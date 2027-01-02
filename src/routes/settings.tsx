import { createFileRoute } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import type { Settings } from "@/domain/entities/settings";
import { useActiveMotorcycle } from "@/features/dashboard/use-active-motorcycle";
import { DataCard } from "@/features/settings/data-card";
import { SettingCard, SettingRow } from "@/features/settings/setting-card";
import { ThresholdRow } from "@/features/settings/threshold-row";
import { db } from "@/infrastructure/database/db";
import { createSettingsRepository } from "@/infrastructure/repositories/settings-repository";

export const Route = createFileRoute("/settings")({ component: SettingsPage });

const repository = createSettingsRepository(db);

function SettingsPage() {
	const data = useActiveMotorcycle();
	const settings = useLiveQuery(() => repository.get());
	const motorcycle = data?.motorcycle;

	const save = (changes: Partial<Settings>) =>
		repository.save({
			id: "app",
			currency: "IDR",
			...settings,
			...changes,
			updatedAt: new Date().toISOString(),
		});

	return (
		<div className="grid gap-3">
			<h1 className="font-semibold text-xl">Setelan</h1>
			{motorcycle ? (
				<SettingCard title="Kendaraan">
					<SettingRow
						label="Motor"
						value={`${motorcycle.brand} ${motorcycle.model} ${motorcycle.year}`}
					/>
					<SettingRow label="Varian" value={motorcycle.variant} />
					<SettingRow label="Mulai dipakai" value={motorcycle.inServiceDate} />
				</SettingCard>
			) : null}
			{settings ? (
				<SettingCard title="Pengingat default">
					<ThresholdRow
						label="Ambang jarak"
						unit="km"
						value={settings.defaultWarningKm ?? 0}
						onSave={(defaultWarningKm) => save({ defaultWarningKm })}
					/>
					<ThresholdRow
						label="Ambang waktu"
						unit="hari"
						value={settings.defaultWarningDays ?? 0}
						onSave={(defaultWarningDays) => save({ defaultWarningDays })}
					/>
					<SettingRow label="Mata uang" value="Rupiah (IDR)" />
				</SettingCard>
			) : null}
			<DataCard />
			<SettingCard title="Tentang">
				<SettingRow label="Versi aplikasi" value={__APP_VERSION__} />
			</SettingCard>
		</div>
	);
}
