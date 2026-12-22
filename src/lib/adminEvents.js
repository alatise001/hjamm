import { db } from '@/prisma/db';

export async function getAdminEvents() {
  const events = await db.orm.events
    .where({ deletedAt: null })
    .orderBy({ startDate: -1 })
    .all();

  return events.map((event) => ({
    ...event,
    id: String(event.id),
  }));
}

export async function getAdminEvent(id) {
  const event = await db.orm.events
    .where({ id, deletedAt: null })
    .first();

  if (!event) return null;

  return {
    ...event,
    id: String(event.id),
    startDate: event.startDate.toISOString(),
    endDate: event.endDate?.toISOString() ?? '',
    updatedAt: event.updatedAt.toISOString(),
  };
}
