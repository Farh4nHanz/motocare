import { z } from "zod";

const text = z.string();
const id = z.string().min(1);
const whole = z.number().int().nonnegative();
const optionalWhole = whole.optional();
const optionalText = text.optional();
const date = z.iso.date();
const action = z.enum(["inspect", "clean", "adjust", "replace"]);
const stamps = { createdAt: text, updatedAt: text };

export const backupSchema = z.object({
	app: z.literal("motocare"),
	formatVersion: z.literal(1),
	exportedAt: text,
	data: z.object({
		motorcycles: z.array(
			z.object({
				id,
				brand: text,
				model: text,
				variant: text,
				year: whole,
				initialOdometer: whole,
				inServiceDate: date,
				initialReadingDate: date,
				isActive: z.boolean(),
				...stamps,
			}),
		),
		components: z.array(
			z.object({
				id,
				motorcycleId: id,
				name: text,
				category: z.enum([
					"engine",
					"transmission",
					"braking",
					"electrical",
					"tires",
					"other",
				]),
				description: optionalText,
				isActive: z.boolean(),
				...stamps,
			}),
		),
		maintenanceRules: z.array(
			z.object({
				id,
				componentId: id,
				seriesId: id,
				version: whole,
				supersedesRuleId: optionalText,
				alsoResetsSeriesIds: z.array(id).optional(),
				name: text,
				actionType: action,
				firstDueKm: optionalWhole,
				firstDueDate: date.optional(),
				intervalKm: whole.positive().optional(),
				intervalMonths: whole.positive().optional(),
				warningKm: optionalWhole,
				warningDays: optionalWhole,
				source: z.object({
					document: text,
					page: optionalWhole,
					revision: optionalText,
					url: optionalText,
				}),
				effectiveFrom: date,
				isActive: z.boolean(),
				...stamps,
			}),
		),
		odometerLogs: z.array(
			z.object({
				id,
				motorcycleId: id,
				odometer: whole,
				readingDate: date,
				source: z.enum(["manual", "service"]),
				serviceRecordId: optionalText,
				notes: optionalText,
				supersedesLogId: optionalText,
				correctionReason: optionalText,
				voidedAt: optionalText,
				createdAt: text,
			}),
		),
		serviceRecords: z.array(
			z.object({
				id,
				motorcycleId: id,
				odometer: whole,
				serviceDate: date,
				serviceLocation: optionalText,
				laborCost: whole,
				notes: optionalText,
				canceledAt: optionalText,
				cancelReason: optionalText,
				...stamps,
			}),
		),
		serviceItems: z.array(
			z.object({
				id,
				serviceRecordId: id,
				componentId: id,
				maintenanceRuleId: optionalText,
				actionType: action,
				partCost: whole,
				notes: optionalText,
				createdAt: text,
				canceledAt: optionalText,
				cancelReason: optionalText,
			}),
		),
		settings: z
			.array(
				z.object({
					id: z.literal("app"),
					currency: z.literal("IDR"),
					defaultWarningKm: optionalWhole,
					defaultWarningDays: optionalWhole,
					updatedAt: text,
				}),
			)
			.length(1),
	}),
});

export type Backup = z.infer<typeof backupSchema>;
