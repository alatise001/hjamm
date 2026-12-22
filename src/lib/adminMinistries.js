import { cache } from 'react';

import { db } from '@/prisma/db';

export const getAdminMinistries = cache(async (filters) => {
  const { search = '', visibility = 'all', page = 1, pageSize = 10 } = filters;

  const where = {
    deletedAt: null,
    ...(visibility !== 'all' ? { isVisible: visibility === 'visible' } : {}),
  };

  const query = String(search ?? '').trim();

  let ministries = await db.orm.ministries
    .where(where)
    .orderBy({ sortOrder: 1 })
    .all();

  if (query) {
    const needle = query.toLowerCase();
    ministries = ministries.filter(
      (m) =>
        m.name.toLowerCase().includes(needle) ||
        (m.coordinatorName ?? '').toLowerCase().includes(needle),
    );
  }

  const total = ministries.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    ministries: ministries.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize,
    ).map((m) => ({
      id: m.id,
      name: m.name,
      slug: m.slug,
      coordinatorName: m.coordinatorName,
      meetingSchedule: m.meetingSchedule,
      isVisible: m.isVisible,
      sortOrder: m.sortOrder,
    })),
    total,
    pageCount,
    currentPage,
  };
});

export const getAdminMinistry = cache(async (id) => {
  const ministry = await db.orm.ministries
    .where({ id, deletedAt: null })
    .first();

  return ministry || null;
});

export const getAdminMinistriesCount = cache(async () => {
  return db.orm.ministries.count({ where: { deletedAt: null } });
});
