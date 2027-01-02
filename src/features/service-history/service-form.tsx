import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
	NativeSelect,
	NativeSelectOption,
} from "@/components/ui/native-select";
import type { Component } from "@/domain/entities/component";
import type {
	MaintenanceAction,
	MaintenanceRule,
} from "@/domain/entities/maintenance-rule";
import type { Motorcycle } from "@/domain/entities/motorcycle";
import { actionLabels } from "@/features/maintenance/labels";
import { db } from "@/infrastructure/database/db";
import { today } from "@/lib/date";
import { type FormErrors, fromThrown, fromZod } from "@/lib/form-errors";
import { serviceSchema } from "@/schemas/forms";
import { createServiceRecordService } from "./service-record-service";

const service = createServiceRecordService(db);
const emptyItem = { componentId: "", actionType: "replace", partCost: "" };
const textFields = [
	["serviceDate", "Tanggal servis", "date"],
	["odometer", "Odometer (km)", "number"],
	["serviceLocation", "Tempat servis", "text"],
	["laborCost", "Biaya jasa", "number"],
	["notes", "Catatan", "text"],
] as const;

export function ServiceForm({
	motorcycleId,
	components,
	rules,
	onSaved,
}: {
	motorcycleId: Motorcycle["id"];
	components: Component[];
	rules: MaintenanceRule[];
	onSaved: () => void;
}) {
	const [errors, setErrors] = useState<FormErrors>({});
	const form = useForm({
		defaultValues: {
			serviceDate: today(),
			odometer: "",
			serviceLocation: "",
			laborCost: "",
			notes: "",
			items: [emptyItem],
		},
		onSubmit: async ({ value }) => {
			const parsed = serviceSchema.safeParse(value);
			if (!parsed.success) return setErrors(fromZod(parsed.error));
			if (parsed.data.serviceDate > today()) {
				return setErrors({ serviceDate: "Tidak boleh di masa depan" });
			}
			try {
				await service.create({
					...parsed.data,
					motorcycleId,
					// Item ditautkan ke aturan aktif agar siklusnya ikut diperbarui.
					items: parsed.data.items.map((item) => ({
						...item,
						maintenanceRuleId: rules.find(
							(rule) =>
								rule.isActive &&
								rule.componentId === item.componentId &&
								rule.actionType === item.actionType,
						)?.id,
					})),
				});
				onSaved();
			} catch (error) {
				const thrown = fromThrown(error);
				setErrors({ ...thrown, form: Object.values(thrown)[0] ?? "" });
			}
		},
	});

	return (
		<form
			noValidate
			className="grid gap-4"
			onSubmit={(event) => {
				event.preventDefault();
				form.handleSubmit();
			}}
		>
			{textFields.map(([name, label, type]) => (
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
			<form.Field name="items" mode="array">
				{(list) => (
					<div className="grid gap-3">
						{list.state.value.map((_, index) => (
							<fieldset
								key={index}
								className="grid gap-3 rounded-xl border border-border p-4"
							>
								<legend className="px-1 text-muted-foreground text-sm">
									Item {index + 1}
								</legend>
								<form.Field name={`items[${index}].componentId`}>
									{(field) => (
										<div className="grid gap-1.5">
											<Label htmlFor={field.name}>Komponen</Label>
											<NativeSelect
												id={field.name}
												className="w-full"
												value={field.state.value}
												onChange={(event) =>
													field.handleChange(event.target.value)
												}
											>
												<NativeSelectOption value="">
													Pilih komponen
												</NativeSelectOption>
												{components.map((component) => (
													<NativeSelectOption
														key={component.id}
														value={component.id}
													>
														{component.name}
													</NativeSelectOption>
												))}
											</NativeSelect>
											{errors[`items.${index}.componentId`] ? (
												<p className="text-destructive text-xs">
													{errors[`items.${index}.componentId`]}
												</p>
											) : null}
										</div>
									)}
								</form.Field>
								<form.Field name={`items[${index}].actionType`}>
									{(field) => (
										<div className="grid gap-1.5">
											<Label htmlFor={field.name}>Tindakan</Label>
											<NativeSelect
												id={field.name}
												className="w-full"
												value={field.state.value}
												onChange={(event) =>
													field.handleChange(
														event.target.value as MaintenanceAction,
													)
												}
											>
												{Object.entries(actionLabels).map(([value, text]) => (
													<NativeSelectOption key={value} value={value}>
														{text}
													</NativeSelectOption>
												))}
											</NativeSelect>
										</div>
									)}
								</form.Field>
								<form.Field name={`items[${index}].partCost`}>
									{(field) => (
										<FormField
											label="Biaya suku cadang"
											type="number"
											value={field.state.value}
											onChange={(event) =>
												field.handleChange(event.target.value)
											}
											error={errors[`items.${index}.partCost`]}
										/>
									)}
								</form.Field>
								{list.state.value.length > 1 ? (
									<Button
										type="button"
										variant="ghost"
										onClick={() => list.removeValue(index)}
									>
										Hapus item
									</Button>
								) : null}
							</fieldset>
						))}
						<Button
							type="button"
							variant="outline"
							onClick={() => list.pushValue(emptyItem)}
						>
							Tambah item
						</Button>
					</div>
				)}
			</form.Field>
			{errors.form ? (
				<p className="text-destructive text-sm">{errors.form}</p>
			) : null}
			<form.Subscribe selector={(state) => state.isSubmitting}>
				{(busy) => (
					<Button type="submit" className="h-11 w-full" disabled={busy}>
						Simpan servis
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}
