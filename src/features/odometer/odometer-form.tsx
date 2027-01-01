import { useForm } from "@tanstack/react-form";
import { useState } from "react";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import type { Motorcycle } from "@/domain/entities/motorcycle";
import { db } from "@/infrastructure/database/db";
import { today } from "@/lib/date";
import { type FormErrors, fromThrown, fromZod } from "@/lib/form-errors";
import { readingSchema } from "@/schemas/forms";
import { createOdometerService } from "./odometer-service";

const service = createOdometerService(db);

export function OdometerForm({
	motorcycleId,
}: {
	motorcycleId: Motorcycle["id"];
}) {
	const [errors, setErrors] = useState<FormErrors>({});
	const form = useForm({
		defaultValues: { odometer: "", readingDate: today() },
		onSubmit: async ({ value, formApi }) => {
			const parsed = readingSchema.safeParse(value);
			if (!parsed.success) return setErrors(fromZod(parsed.error));
			if (parsed.data.readingDate > today()) {
				return setErrors({ readingDate: "Tidak boleh di masa depan" });
			}
			try {
				await service.addReading({ motorcycleId, ...parsed.data });
				setErrors({});
				formApi.reset();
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
			<form.Field name="odometer">
				{(field) => (
					<FormField
						label="Odometer (km)"
						type="number"
						inputMode="numeric"
						value={field.state.value}
						onChange={(event) => field.handleChange(event.target.value)}
						error={errors.odometer}
					/>
				)}
			</form.Field>
			<form.Field name="readingDate">
				{(field) => (
					<FormField
						label="Tanggal dibaca"
						type="date"
						value={field.state.value}
						onChange={(event) => field.handleChange(event.target.value)}
						error={errors.readingDate}
					/>
				)}
			</form.Field>
			{errors.form ? (
				<p className="text-destructive text-sm">{errors.form}</p>
			) : null}
			<form.Subscribe selector={(state) => state.isSubmitting}>
				{(busy) => (
					<Button type="submit" className="h-11 w-full" disabled={busy}>
						Simpan odometer
					</Button>
				)}
			</form.Subscribe>
		</form>
	);
}
