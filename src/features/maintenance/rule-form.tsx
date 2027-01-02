import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import { addMonths } from "@/domain/calculations/add-months";
import type { Motorcycle } from "@/domain/entities/motorcycle";
import { db } from "@/infrastructure/database/db";
import { today } from "@/lib/date";
import { type FormErrors, fromThrown, fromZod } from "@/lib/form-errors";
import { ruleSchema } from "@/schemas/forms";
import { actionLabels, categoryLabels } from "./labels";
import { createMaintenanceService } from "./maintenance-service";

const service = createMaintenanceService(db);

const selects = [
	["category", "Kategori", categoryLabels],
	["actionType", "Tindakan", actionLabels],
] as const;

const inputs = [
	["intervalKm", "Interval (km)", "number"],
	["firstDueKm", "Target awal (km)", "number"],
	["intervalMonths", "Interval (bulan)", "number"],
	["firstDueDate", "Target awal (tanggal)", "date"],
	["document", "Sumber (mis. buku pedoman, halaman)", "text"],
] as const;

export function RuleForm({
	motorcycle,
	onSaved,
}: {
	motorcycle: Motorcycle;
	onSaved: () => void;
}) {
	const [errors, setErrors] = useState<FormErrors>({});
	const form = useForm({
		defaultValues: {
			componentName: "",
			category: "engine",
			actionType: "inspect",
			intervalKm: "",
			firstDueKm: "",
			intervalMonths: "",
			firstDueDate: "",
			document: "",
		},
		onSubmit: async ({ value }) => {
			const parsed = ruleSchema.safeParse(value);
			if (!parsed.success) return setErrors(fromZod(parsed.error));
			try {
				await service.createRule(
					{ motorcycleId: motorcycle.id, ...parsed.data },
					today(),
				);
				onSaved();
			} catch (error) {
				setErrors(fromThrown(error));
			}
		},
	});

	const fillFirstDueDate = () => {
		const months = Number(form.getFieldValue("intervalMonths"));
		if (months > 0) {
			form.setFieldValue(
				"firstDueDate",
				addMonths(motorcycle.inServiceDate, months),
			);
		}
	};

	return (
		<form
			noValidate
			className="grid gap-4"
			onSubmit={(event) => {
				event.preventDefault();
				form.handleSubmit();
			}}
		>
			<form.Field name="componentName">
				{(field) => (
					<FormField
						label="Nama komponen"
						value={field.state.value}
						onChange={(event) => field.handleChange(event.target.value)}
						error={errors.componentName}
					/>
				)}
			</form.Field>
			{selects.map(([name, label, options]) => (
				<form.Field key={name} name={name}>
					{(field) => (
						<div className="grid gap-1.5">
							<Label htmlFor={name}>{label}</Label>
							<NativeSelect
								id={name}
								className="w-full"
								value={field.state.value}
								onChange={(event) => field.handleChange(event.target.value)}
							>
								{Object.entries(options).map(([value, text]) => (
									<NativeSelectOption key={value} value={value}>
										{text}
									</NativeSelectOption>
								))}
							</NativeSelect>
							{errors[name] ? (
								<p className="text-destructive text-xs">{errors[name]}</p>
							) : null}
						</div>
					)}
				</form.Field>
			))}
			{inputs.map(([name, label, type]) => (
				<form.Field key={name} name={name}>
					{(field) => (
						<FormField
							label={label}
							type={type}
							value={field.state.value}
							onChange={(event) => field.handleChange(event.target.value)}
							error={errors[name]}
						/>
					)}
				</form.Field>
			))}
			<Button type="button" variant="outline" onClick={fillFirstDueDate}>
				Hitung target tanggal dari tanggal mulai dipakai
			</Button>
			{errors.form ? (
				<p className="text-destructive text-sm">{errors.form}</p>
			) : null}
			<form.Subscribe selector={(state) => state.isSubmitting}>
				{(busy) => (
					<Button type="submit" className="h-11 w-full" disabled={busy}>
						Simpan aturan
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}
