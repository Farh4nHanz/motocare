import { z } from "zod";

const text = (label: string) =>
	z.string().trim().min(1, `${label} wajib diisi`);

const km = z
	.string()
	.refine((value) => !value.trim().startsWith("-"), {
		message: "Odometer tidak boleh minus",
		abort: true,
	})
	.regex(/^\d+$/, "Isi angka bulat tanpa titik")
	.transform(Number);

const date = z.iso.date("Tanggal wajib diisi");

export const motorcycleSchema = z.object({
	brand: text("Merek"),
	model: text("Model"),
	variant: text("Varian"),
	year: z
		.string()
		.regex(/^(19|20)\d{2}$/, "Isi tahun 4 digit")
		.transform(Number),
	initialOdometer: km,
	inServiceDate: date,
	initialReadingDate: date,
});

export const readingSchema = z.object({ odometer: km, readingDate: date });

const optionalNumber = z
	.string()
	.regex(/^\d*$/, "Isi angka bulat, minimal 0")
	.transform((value) => (value === "" ? undefined : Number(value)));

export const ruleSchema = z.object({
	componentName: text("Nama komponen"),
	category: z.enum([
		"engine",
		"transmission",
		"braking",
		"electrical",
		"tires",
		"other",
	]),
	actionType: z.enum(["inspect", "clean", "adjust", "replace"]),
	intervalKm: optionalNumber,
	intervalMonths: optionalNumber,
	firstDueKm: optionalNumber,
	firstDueDate: z
		.string()
		.transform((value) => (value === "" ? undefined : value)),
	document: text("Sumber"),
});

const rupiah = z
	.string()
	.regex(/^\d*$/, "Isi angka Rupiah tanpa titik, minimal 0")
	.transform(Number);

export const serviceSchema = z.object({
	serviceDate: date,
	odometer: km,
	serviceLocation: z.string().trim(),
	laborCost: rupiah,
	notes: z.string().trim(),
	items: z
		.array(
			z.object({
				componentId: z.string().min(1, "Pilih komponen"),
				actionType: z.enum(["inspect", "clean", "adjust", "replace"]),
				partCost: rupiah,
			}),
		)
		.min(1, "Minimal satu item"),
});
