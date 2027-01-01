/** Penambahan bulan kalender dengan clamping akhir bulan (PRD 8.4). */
export function addMonths(dateString: string, months: number): string {
	const [year, month, day] = dateString.split("-").map(Number) as [
		number,
		number,
		number,
	];
	const target = month - 1 + months;
	const targetYear = year + Math.floor(target / 12);
	const targetMonth = ((target % 12) + 12) % 12;
	const lastDay = new Date(
		Date.UTC(targetYear, targetMonth + 1, 0),
	).getUTCDate();
	return new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay)))
		.toISOString()
		.slice(0, 10);
}
