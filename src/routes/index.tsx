import { createFileRoute, Link } from "@tanstack/react-router";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { useActiveMotorcycle } from "@/features/dashboard/use-active-motorcycle";
import { OnboardingForm } from "@/features/motorcycle/onboarding-form";

export const Route = createFileRoute("/")({ component: Dashboard });

function Dashboard() {
	const data = useActiveMotorcycle();
	if (data === undefined) return null;
	if (data === null) return <OnboardingForm />;
	const { motorcycle, current } = data;

	return (
		<div className="grid gap-3">
			<header>
				<h1 className="font-semibold text-xl">
					{motorcycle.brand} {motorcycle.model} {motorcycle.year}
				</h1>
				<p className="text-muted-foreground text-sm">{motorcycle.variant}</p>
			</header>
			<section className="grid gap-2 rounded-xl bg-primary p-4 text-primary-foreground">
				<h2 className="text-sm">Odometer terkini</h2>
				<p className="font-semibold text-3xl">
					{current.odometer.toLocaleString("id-ID")} km
				</p>
				<p className="text-sm">Dibaca {current.readingDate}</p>
				<Link
					to="/odometer"
					className={cn(
						buttonVariants(),
						"h-11 w-full bg-primary-foreground text-primary hover:bg-primary-foreground/90",
					)}
				>
					Perbarui odometer
				</Link>
			</section>
		</div>
	);
}
