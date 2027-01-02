import { describe, expect, it } from "vitest";
import { recordTotal } from "@/domain/calculations/cost";

const record = {
	id: "s1",
	motorcycleId: "m1",
	odometer: 1,
	serviceDate: "2027-01-01",
	laborCost: 15000,
	createdAt: "",
	updatedAt: "",
};
const item = {
	id: "i1",
	serviceRecordId: "s1",
	componentId: "c1",
	actionType: "replace" as const,
	partCost: 75000,
	createdAt: "",
};

describe("recordTotal", () => {
	it("menjumlahkan jasa dan item aktif", () => {
		const items = [item, { ...item, id: "i2", canceledAt: "x" }];
		expect(recordTotal(record, items)).toBe(90000);
	});

	it("mengabaikan record yang dibatalkan", () => {
		expect(recordTotal({ ...record, canceledAt: "x" }, [item])).toBe(0);
	});
});
