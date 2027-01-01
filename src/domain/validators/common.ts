export class ValidationError extends Error {
	constructor(
		readonly field: string,
		message: string,
	) {
		super(message);
		this.name = "ValidationError";
	}
}

export function assertDate(field: string, value: string): void {
	const time = Date.parse(`${value}T00:00:00Z`);
	const valid =
		/^\d{4}-\d{2}-\d{2}$/.test(value) &&
		!Number.isNaN(time) &&
		new Date(time).toISOString().slice(0, 10) === value;
	if (!valid) throw new ValidationError(field, "Tanggal tidak valid");
}

export function assertWholeNumber(field: string, value: number): void {
	if (!Number.isInteger(value) || value < 0) {
		throw new ValidationError(field, "Harus bilangan bulat, minimal 0");
	}
}
