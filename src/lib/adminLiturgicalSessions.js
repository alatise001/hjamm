import { cache } from 'react';
import { db } from '@/prisma/db';

const PAGE_SIZE = 10;

const FREQUENCY_LABELS = { DAILY: 'Daily', WEEKLY: 'Weekly', MONTHLY: 'Monthly' };

export function frequencyLabel(frequency) {
  return FREQUENCY_LABELS[frequency] ?? frequency;
}

const TAB_VALUES = ['all', 'recurring', 'one-time'];
const STATUS_VALUES = ['all', 'published', 'draft'];

function recurrenceFor(entry) {
  if (entry.onDate) {
    return new Date(entry.onDate).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
  if (entry.daysOfWeek && entry.daysOfWeek.length > 0) {
    return entry.daysOfWeek.length === 7 ? 'Daily' : 'Weekly';
  }
  return 'One-time';
}

export const getAdminScheduleEntries = cache(async (filters) => {
  const { search = '', tab = 'all', status = 'all', page = 1, pageSize = PAGE_SIZE } = filters;

  const safeTab = TAB_VALUES.includes(tab) ? tab : 'all';
  const safeStatus = STATUS_VALUES.includes(status) ? status : 'all';

  let entries = await db.orm.schedule_entries.where({}).orderBy({ sortOrder: 1 }).all();

  entries = entries.filter((entry) => {
    if (safeTab === 'recurring') {
      return !entry.onDate && entry.daysOfWeek && entry.daysOfWeek.length > 0;
    }
    if (safeTab === 'one-time') {
      return Boolean(entry.onDate);
    }
    return true;
  });

  entries = entries.filter((entry) => {
    if (safeStatus === 'published') {
      return entry.isActive === true;
    }
    if (safeStatus === 'draft') {
      return entry.isActive === false;
    }
    return true;
  });

  const query = String(search ?? '').trim();
  if (query) {
    const needle = query.toLowerCase();
    entries = entries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(needle) ||
        (entry.description ?? '').toLowerCase().includes(needle) ||
        recurrenceFor(entry).toLowerCase().includes(needle),
    );
  }

  const total = entries.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    entries: entries
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map((entry) => ({
        id: entry.id,
        title: entry.title,
        description: entry.description,
        time: entry.time,
        timezone: entry.timezone,
        daysOfWeek: entry.daysOfWeek,
        onDate: entry.onDate,
        youtubeUrl: entry.youtubeUrl,
        isActive: entry.isActive,
        sortOrder: entry.sortOrder,
        recurrence: recurrenceFor(entry),
      })),
    total,
    pageCount,
    currentPage,
  };
});

export const getAdminScheduleEntry = cache(async (id) => {
  const entry = await db.orm.schedule_entries.where({ id }).first();
  return entry || null;
});

export const getAdminScheduleEntriesCount = cache(async () => {
  return (await db.orm.schedule_entries.where({}).all()).length;
});
