import type { z } from "zod";
import { ValidationError } from "@/domain/validators/common";

export type FormErrors = Record<string, string>;

export const fromZod = (error: z.ZodError): FormErrors =>
	Object.fromEntries(
		error.issues.map((issue) => [String(issue.path[0]), issue.message]),
	);

export const fromThrown = (error: unknown): FormErrors =>
	error instanceof ValidationError
		? { [error.field]: error.message }
		: { form: "Gagal menyimpan. Coba lagi." };
