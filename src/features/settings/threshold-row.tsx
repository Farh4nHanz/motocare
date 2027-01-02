import { useState } from "react";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { SettingRow } from "./setting-card";

export function ThresholdRow({
	label,
	unit,
	value,
	onSave,
}: {
	label: string;
	unit: string;
	value: number;
	onSave: (value: number) => Promise<unknown>;
}) {
	const [open, setOpen] = useState(false);
	const [draft, setDraft] = useState("");
	const [error, setError] = useState("");

	const submit = async () => {
		if (!/^\d+$/.test(draft)) return setError("Isi angka bulat, minimal 0");
		try {
			await onSave(Number(draft));
			setOpen(false);
		} catch {
			setError("Gagal menyimpan. Coba lagi.");
		}
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(next) => {
				setDraft(String(value));
				setError("");
				setOpen(next);
			}}
		>
			<DialogTrigger render={<button type="button" className="text-left" />}>
				<SettingRow label={label} value={`${value} ${unit}  ›`} />
			</DialogTrigger>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{label}</DialogTitle>
				</DialogHeader>
				<FormField
					label={`Dalam ${unit}`}
					type="number"
					inputMode="numeric"
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					error={error}
				/>
				<Button className="h-11 w-full" onClick={submit}>
					Simpan
				</Button>
			</DialogContent>
		</Dialog>
	);
}
