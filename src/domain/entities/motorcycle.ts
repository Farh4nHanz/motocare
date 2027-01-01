export interface Motorcycle {
	id: string;
	brand: string;
	model: string;
	variant: string;
	year: number;
	initialOdometer: number;
	inServiceDate: string; // YYYY-MM-DD
	initialReadingDate: string; // YYYY-MM-DD
	isActive: boolean;
	createdAt: string;
	updatedAt: string;
}
