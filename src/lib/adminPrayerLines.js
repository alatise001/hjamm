import { cache } from 'react';

import { db } from '@/prisma/db';

const PAGE_SIZE = 10;

const FREQUENCY_LABELS = {
  DAILY: 'Daily',
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
};

export function frequencyLabel(frequency) {
  return FREQUENCY_LABELS[frequency] ?? frequency;
}

export function frequencyDisplay(line) {
  return line.scheduleNote ?? frequencyLabel(line.frequency);
}

const AVAILABILITY_VALUES = ['all', 'active', 'inactive'];

export const getAdminPrayerLines = cache(async (filters) => {
  const {
    search = '',
    availability = 'all',
    page = 1,
    pageSize = PAGE_SIZE,
  } = filters;

  const safeAvailability = AVAILABILITY_VALUES.includes(availability)
    ? availability
    : 'all';

  const where = {};

  let lines = await db.orm.prayer_lines.where(where).orderBy({ sortOrder: 1 }).all();

  if (safeAvailability !== 'all') {
    lines = lines.filter((line) => line.isActive === (safeAvailability === 'active'));
  }

  const query = String(search ?? '').trim();

  if (query) {
    const needle = query.toLowerCase();
    lines = lines.filter(
      (line) =>
        line.name.toLowerCase().includes(needle) ||
        frequencyLabel(line.frequency).toLowerCase().includes(needle) ||
        (line.scheduleNote ?? '').toLowerCase().includes(needle) ||
        (line.dialNumber ?? '').toLowerCase().includes(needle) ||
        (line.accessCode ?? '').toLowerCase().includes(needle),
    );
  }

  const total = lines.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    lines: lines.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize,
    ).map((line) => ({
      id: line.id,
      name: line.name,
      frequency: line.frequency,
      frequencyLabel: frequencyLabel(line.frequency),
      scheduleNote: line.scheduleNote,
      frequencyDisplay: frequencyDisplay(line),
      dialNumber: line.dialNumber,
      accessCode: line.accessCode,
      isActive: line.isActive,
      sortOrder: line.sortOrder,
    })),
    total,
    pageCount,
    currentPage,
  };
});

export const getAdminPrayerLine = cache(async (id) => {
  let line;
  try {
    line = await db.orm.prayer_lines.where({ id }).first();
  } catch {
    line = null;
  }

  return line || null;
});

export const getAdminPrayerLinesCount = cache(async () => {
  const lines = await db.orm.prayer_lines.where({}).all();

  return lines.length;
});