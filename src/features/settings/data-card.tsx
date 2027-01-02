import { type ChangeEvent, useRef, useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
	exportBackup,
	parseBackup,
	restoreBackup,
} from "@/infrastructure/backup/backup";
import { db } from "@/infrastructure/database/db";
import { today } from "@/lib/date";
import type { Backup } from "@/schemas/backup";
import { SettingCard, SettingRow } from "./setting-card";

export function DataCard() {
	const input = useRef<HTMLInputElement>(null);
	const [pending, setPending] = useState<Backup | null>(null);
	const [message, setMessage] = useState("");

	const run = async (task: () => Promise<void>) => {
		setMessage("");
		try {
			await task();
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Gagal");
		}
	};

	const download = () =>
		run(async () => {
			const backup = await exportBackup(db);
			const url = URL.createObjectURL(
				new Blob([JSON.stringify(backup, null, 2)], {
					type: "application/json",
				}),
			);
			const link = document.createElement("a");
			link.href = url;
			link.download = `motocare-${today()}.json`;
			link.click();
			URL.revokeObjectURL(url);
		});

	const pick = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		event.target.value = "";
		if (file) run(async () => setPending(parseBackup(await file.text())));
	};

	const restore = () =>
		run(async () => {
			const backup = pending;
			setPending(null);
			if (!backup) return;
			await restoreBackup(db, backup);
			setMessage("Data berhasil dipulihkan");
		});

	return (
		<SettingCard title="Data">
			<button type="button" className="text-left" onClick={download}>
				<SettingRow label="Ekspor ke JSON" value="›" />
			</button>
			<button
				type="button"
				className="text-left"
				onClick={() => input.current?.click()}
			>
				<SettingRow label="Impor dan pulihkan" value="›" />
			</button>
			<input
				ref={input}
				type="file"
				accept="application/json,.json"
				aria-label="File backup"
				className="hidden"
				onChange={pick}
			/>
			<p className="text-muted-foreground text-xs">
				Data hanya tersimpan di perangkat ini. Ekspor secara berkala.
			</p>
			{message ? <output className="text-sm">{message}</output> : null}
			<AlertDialog
				open={pending !== null}
				onOpenChange={(open) => {
					if (!open) setPending(null);
				}}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Ganti semua data?</AlertDialogTitle>
						<AlertDialogDescription>
							Semua data di perangkat ini diganti dengan isi file backup.
							Tindakan ini tidak bisa diurungkan.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Batal</AlertDialogCancel>
						<AlertDialogAction variant="destructive" onClick={restore}>
							Ya, ganti
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</SettingCard>
	);
}
