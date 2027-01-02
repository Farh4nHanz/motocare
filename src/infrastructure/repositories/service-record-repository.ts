import type { ServiceItem } from "@/domain/entities/service-item";
import type { ServiceRecord } from "@/domain/entities/service-record";
import type { MotoCareDatabase } from "@/infrastructure/database/db";

export function createServiceRecordRepository(db: MotoCareDatabase) {
	return {
		listByMotorcycle: (motorcycleId: ServiceRecord["motorcycleId"]) =>
			db.serviceRecords.where({ motorcycleId }).toArray(),
		listItemsByComponents: (ids: ServiceItem["componentId"][]) =>
			db.serviceItems.where("componentId").anyOf(ids).toArray(),
		findById: (id: ServiceRecord["id"]) => db.serviceRecords.get(id),
		add: (record: ServiceRecord) => db.serviceRecords.add(record),
		addItems: (items: ServiceItem[]) => db.serviceItems.bulkAdd(items),
		update: (id: ServiceRecord["id"], changes: Partial<ServiceRecord>) =>
			db.serviceRecords.update(id, changes),
	};
}
