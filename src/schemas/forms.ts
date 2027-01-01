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
