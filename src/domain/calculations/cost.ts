import type { ServiceItem } from "@/domain/entities/service-item";
import type { ServiceRecord } from "@/domain/entities/service-record";

/** Biaya jasa + suku cadang item aktif. Record batal bernilai 0 (PRD 7.2). */
export function recordTotal(record: ServiceRecord, items: ServiceItem[]) {
	if (record.canceledAt) return 0;
	return items
		.filter((item) => item.serviceRecordId === record.id && !item.canceledAt)
		.reduce((total, item) => total + item.partCost, record.laborCost);
}
