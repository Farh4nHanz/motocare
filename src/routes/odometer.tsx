import { createFileRoute, Link } from "@tanstack/react-router";
import { useActiveMotorcycle } from "@/features/dashboard/use-active-motorcycle";
import { OdometerForm } from "@/features/odometer/odometer-form";

export const Route = createFileRoute("/odometer")({ component: OdometerPage });

function OdometerPage() {
	const data = useActiveMotorcycle();
	if (data === undefined) return null;
	if (data === null) return <Link to="/">Isi data motor dulu</Link>;

	return (
		<div className="grid gap-4">
			<h1 className="font-semibold text-xl">Odometer</h1>
			<OdometerForm motorcycleId={data.motorcycle.id} />
			<ul className="divide-y divide-border text-sm">
				{data.history.map((log) => (
					<li key={log.id} className="flex justify-between py-2">
						<span>{log.readingDate}</span>
						<span>{log.odometer.toLocaleString("id-ID")} km</span>
					</li>
				))}
			</ul>
		</div>
	);
}
