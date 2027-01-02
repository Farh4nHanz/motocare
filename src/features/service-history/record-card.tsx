import { useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { actionLabels } from "@/features/maintenance/labels";
import { db } from "@/infrastructure/database/db";
import { createServiceRecordService } from "./service-record-service";

const service = createServiceRecordService(db);

export type HistoryEntry = Awaited<ReturnType<typeof service.list>>[number];

export function RecordCard({ entry }: { entry: HistoryEntry }) {
	const { record, items, total } = entry;
	const [open, setOpen] = useState(false);
	const [failed, setFailed] = useState(false);

	const cancel = async () => {
		try {
			await service.cancel(record.id);
			setOpen(false);
		} catch {
			setFailed(true);
		}
	};

	return (
		<li className="grid gap-1 rounded-xl border border-border bg-card p-4 text-sm">
			<div className="flex justify-between font-medium">
				<span>{record.serviceDate}</span>
				<span>
					{record.canceledAt
						? "Dibatalkan"
						: `Rp${total.toLocaleString("id-ID")}`}
				</span>
			</div>
			<p className="text-muted-foreground text-xs">
				{[
					record.serviceLocation,
					`${record.odometer.toLocaleString("id-ID")} km`,
				]
					.filter(Boolean)
					.join(" · ")}
			</p>
			{items.map((item) => (
				<p key={item.id}>
					{item.componentName} · {actionLabels[item.actionType]}
				</p>
			))}
			{record.notes ? (
				<p className="text-muted-foreground text-xs">{record.notes}</p>
			) : null}
			{record.canceledAt ? null : (
				<AlertDialog open={open} onOpenChange={setOpen}>
					<AlertDialogTrigger
						render={<Button variant="outline" className="mt-2" />}
					>
						Batalkan catatan
					</AlertDialogTrigger>
					<AlertDialogContent>
						<AlertDialogHeader>
							<AlertDialogTitle>Batalkan catatan servis?</AlertDialogTitle>
							<AlertDialogDescription>
								Catatan tidak dihitung lagi, termasuk angka odometernya.
								Tindakan ini tidak bisa diurungkan.
							</AlertDialogDescription>
						</AlertDialogHeader>
						{failed ? (
							<p className="text-destructive text-sm">Gagal membatalkan.</p>
						) : null}
						<AlertDialogFooter>
							<AlertDialogCancel>Kembali</AlertDialogCancel>
							<AlertDialogAction variant="destructive" onClick={cancel}>
								Ya, batalkan
							</AlertDialogAction>
						</AlertDialogFooter>
					</AlertDialogContent>
				</AlertDialog>
			)}
		</li>
	);
}
