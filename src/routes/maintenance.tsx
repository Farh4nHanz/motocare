import { createFileRoute, Link } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useActiveMotorcycle } from "@/features/dashboard/use-active-motorcycle";
import {
	actionLabels,
	categoryLabels,
	statusStyles,
} from "@/features/maintenance/labels";
import { createMaintenanceService } from "@/features/maintenance/maintenance-service";
import { RuleForm } from "@/features/maintenance/rule-form";
import { db } from "@/infrastructure/database/db";
import { today } from "@/lib/date";

export const Route = createFileRoute("/maintenance")({
	component: MaintenancePage,
});

const service = createMaintenanceService(db);

function MaintenancePage() {
	const data = useActiveMotorcycle();
	const motorcycleId = data?.motorcycle.id;
	const overview = useLiveQuery(
		async () =>
			motorcycleId ? service.getOverview(motorcycleId, today()) : [],
		[motorcycleId],
	);
	const [adding, setAdding] = useState(false);
	const [tab, setTab] = useState("all");

	if (data === undefined || overview === undefined) return null;
	if (data === null) return <Link to="/">Isi data motor dulu</Link>;

	if (adding) {
		return (
			<div className="grid gap-4">
				<h1 className="font-semibold text-xl">Tambah aturan</h1>
				<RuleForm
					motorcycle={data.motorcycle}
					onSaved={() => setAdding(false)}
				/>
				<Button variant="ghost" onClick={() => setAdding(false)}>
					Batal
				</Button>
			</div>
		);
	}

	const shown = overview.filter(
		(item) => tab === "all" || item.status !== "normal",
	);

	return (
		<div className="grid gap-3">
			<h1 className="font-semibold text-xl">Perawatan</h1>
			<Tabs value={tab} onValueChange={(value) => setTab(String(value))}>
				<TabsList className="w-full">
					<TabsTrigger value="all">Semua</TabsTrigger>
					<TabsTrigger value="attention">Perlu perhatian</TabsTrigger>
				</TabsList>
			</Tabs>
			{shown.length === 0 ? (
				<p className="text-muted-foreground text-sm">
					{overview.length === 0
						? "Belum ada aturan perawatan."
						: "Tidak ada yang perlu perhatian."}
				</p>
			) : null}
			<ul className="grid gap-2">
				{shown.map((item) => (
					<li
						key={item.ruleId}
						className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
					>
						<div>
							<p className="font-medium text-sm">{item.component.name}</p>
							<p className="text-muted-foreground text-xs">
								{[
									categoryLabels[item.component.category],
									actionLabels[item.actionType],
									item.kilometer.nextDue !== undefined &&
										`${item.kilometer.nextDue.toLocaleString("id-ID")} km`,
									item.time.nextDue,
								]
									.filter(Boolean)
									.join(" · ")}
							</p>
						</div>
						<Badge className={statusStyles[item.status].className}>
							{statusStyles[item.status].label}
						</Badge>
					</li>
				))}
			</ul>
			<Button className="h-11 w-full" onClick={() => setAdding(true)}>
				Tambah aturan
			</Button>
		</div>
	);
}
