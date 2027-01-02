import type { MaintenanceStatus } from "@/domain/calculations/maintenance";
import type { ComponentCategory } from "@/domain/entities/component";
import type { MaintenanceAction } from "@/domain/entities/maintenance-rule";

export const categoryLabels: Record<ComponentCategory, string> = {
	engine: "Mesin",
	transmission: "Transmisi",
	braking: "Pengereman",
	electrical: "Kelistrikan",
	tires: "Ban",
	other: "Lainnya",
};

export const actionLabels: Record<MaintenanceAction, string> = {
	inspect: "Periksa",
	clean: "Bersihkan",
	adjust: "Setel",
	replace: "Ganti",
};

export const statusStyles: Record<
	MaintenanceStatus,
	{ label: string; className: string }
> = {
	overdue: {
		label: "Terlambat",
		className: "bg-destructive/10 text-destructive",
	},
	due: {
		label: "Jatuh tempo",
		className: "bg-status-due/10 text-status-due",
	},
	upcoming: {
		label: "Segera",
		className: "bg-status-upcoming/10 text-status-upcoming",
	},
	not_configured: {
		label: "Belum diatur",
		className: "bg-muted text-muted-foreground",
	},
	normal: { label: "Normal", className: "bg-secondary text-foreground" },
};
