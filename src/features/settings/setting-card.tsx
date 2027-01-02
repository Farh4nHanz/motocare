import type { ReactNode } from "react";

export function SettingCard({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<section className="grid gap-3.5 rounded-xl border border-border bg-card p-4">
			<h2 className="font-medium text-[13px] text-muted-foreground">{title}</h2>
			{children}
		</section>
	);
}

export function SettingRow({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex justify-between gap-3 text-sm">
			<span>{label}</span>
			<span className="text-muted-foreground text-[13px]">{value}</span>
		</div>
	);
}
