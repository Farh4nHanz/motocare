import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { db } from "@/infrastructure/database/db";
import { today } from "@/lib/date";
import { type FormErrors, fromThrown, fromZod } from "@/lib/form-errors";
import { motorcycleSchema } from "@/schemas/forms";
import { createMotorcycleService } from "./motorcycle-service";

const service = createMotorcycleService(db);

const fields = [
	["brand", "Merek", "text"],
	["model", "Model", "text"],
	["variant", "Varian", "text"],
	["year", "Tahun", "number"],
	["inServiceDate", "Tanggal mulai dipakai", "date"],
	["initialOdometer", "Odometer saat ini (km)", "number"],
	["initialReadingDate", "Tanggal odometer dibaca", "date"],
] as const;

export function OnboardingForm() {
	const [errors, setErrors] = useState<FormErrors>({});
	const form = useForm({
		defaultValues: {
			brand: "",
			model: "",
			variant: "",
			year: "",
			inServiceDate: "",
			initialOdometer: "",
			initialReadingDate: today(),
		},
		onSubmit: async ({ value }) => {
			const parsed = motorcycleSchema.safeParse(value);
			if (!parsed.success) return setErrors(fromZod(parsed.error));
			try {
				await service.create(parsed.data, today());
				setErrors({});
			} catch (error) {
				setErrors(fromThrown(error));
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
			<h1 className="font-semibold text-xl">Data motor</h1>
			{fields.map(([name, label, type]) => (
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
			{errors.form ? (
				<p className="text-destructive text-sm">{errors.form}</p>
			) : null}
			<form.Subscribe selector={(state) => state.isSubmitting}>
				{(busy) => (
					<Button type="submit" className="h-11 w-full" disabled={busy}>
						Simpan
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}
