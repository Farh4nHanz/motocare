import { createFileRoute, Link } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { useActiveMotorcycle } from "@/features/dashboard/use-active-motorcycle";
import { RecordCard } from "@/features/service-history/record-card";
import { ServiceForm } from "@/features/service-history/service-form";
import { createServiceRecordService } from "@/features/service-history/service-record-service";
import { db } from "@/infrastructure/database/db";
import { createComponentRepository } from "@/infrastructure/repositories/component-repository";
import { createMaintenanceRuleRepository } from "@/infrastructure/repositories/maintenance-rule-repository";

export const Route = createFileRoute("/service-history")({
	component: HistoryPage,
});

const service = createServiceRecordService(db);
const componentRepository = createComponentRepository(db);
const ruleRepository = createMaintenanceRuleRepository(db);

function HistoryPage() {
	const data = useActiveMotorcycle();
	const motorcycleId = data?.motorcycle.id;
	const history = useLiveQuery(async () => {
		if (!motorcycleId) return { entries: [], components: [], rules: [] };
		const components = await componentRepository.listByMotorcycle(motorcycleId);
		return {
			components,
			rules: await ruleRepository.listByComponents(
				components.map((item) => item.id),
			),
			entries: await service.list(motorcycleId),
		};
	}, [motorcycleId]);
	const [adding, setAdding] = useState(false);
	const [filter, setFilter] = useState("");

	if (data === undefined || history === undefined) return null;
	if (data === null) return <Link to="/">Isi data motor dulu</Link>;

	if (adding) {
		return (
			<div className="grid gap-4">
				<h1 className="font-semibold text-xl">Catat servis</h1>
				<ServiceForm
					motorcycleId={data.motorcycle.id}
					components={history.components}
					rules={history.rules}
					onSaved={() => setAdding(false)}
				/>
				<Button variant="ghost" onClick={() => setAdding(false)}>
					Batal
				</Button>
			</div>
		);
	}

	const shown = history.entries.filter(
		(entry) =>
			!filter || entry.items.some((item) => item.componentId === filter),
	);
	const total = history.entries.reduce((sum, entry) => sum + entry.total, 0);

	return (
		<div className="grid gap-3">
			<h1 className="font-semibold text-xl">Riwayat servis</h1>
			<p className="text-sm">Total biaya: Rp{total.toLocaleString("id-ID")}</p>
			<NativeSelect
				aria-label="Saring komponen"
				className="w-full"
				value={filter}
				onChange={(event) => setFilter(event.target.value)}
			>
				<NativeSelectOption value="">Semua komponen</NativeSelectOption>
				{history.components.map((component) => (
					<NativeSelectOption key={component.id} value={component.id}>
						{component.name}
					</NativeSelectOption>
				))}
			</NativeSelect>
			{shown.length === 0 ? (
				<p className="text-muted-foreground text-sm">Belum ada catatan.</p>
			) : null}
			<ul className="grid gap-2">
				{shown.map((entry) => (
					<RecordCard key={entry.record.id} entry={entry} />
				))}
			</ul>
			{history.components.length === 0 ? (
				<Link to="/maintenance" className="text-primary text-sm underline">
					Tambahkan komponen di halaman Perawatan dulu
				</Link>
			) : (
				<Button className="h-11 w-full" onClick={() => setAdding(true)}>
					Catat servis
				</Button>
			)}
		</div>
	);
}
