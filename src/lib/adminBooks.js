import { cache } from 'react';
import { db } from '@/prisma/db';

const PAGE_SIZE = 10;

const TAB_VALUES = ['all', 'visible', 'hidden'];
const STATUS_VALUES = ['all', 'visible', 'hidden'];
const ORDER_VALUES = ['default', 'title-asc'];

export const getAdminBooks = cache(async (filters) => {
  const {
    search = '',
    tab = 'all',
    status = 'all',
    order = 'default',
    page = 1,
    pageSize = PAGE_SIZE,
  } = filters;

  const safeTab = TAB_VALUES.includes(tab) ? tab : 'all';
  const safeStatus = STATUS_VALUES.includes(status) ? status : 'all';
  const safeOrder = ORDER_VALUES.includes(order) ? order : 'default';

  let entries = await db.orm.books
    .where({ deletedAt: null })
    .orderBy({ sortOrder: 1 })
    .all();

  entries = entries.filter((entry) => {
    if (safeTab === 'visible') {
      return entry.isVisible === true;
    }
    if (safeTab === 'hidden') {
      return entry.isVisible === false;
    }
    return true;
  });

  entries = entries.filter((entry) => {
    if (safeStatus === 'visible') {
      return entry.isVisible === true;
    }
    if (safeStatus === 'hidden') {
      return entry.isVisible === false;
    }
    return true;
  });

  const query = String(search ?? '').trim();
  if (query) {
    const needle = query.toLowerCase();
    entries = entries.filter(
      (entry) =>
        entry.title.toLowerCase().includes(needle) ||
        (entry.author ?? '').toLowerCase().includes(needle) ||
        (entry.description ?? '').toLowerCase().includes(needle),
    );
  }

  if (safeOrder === 'title-asc') {
    entries.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    entries.sort(
      (a, b) =>
        a.sortOrder - b.sortOrder || a.title.localeCompare(b.title),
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
        slug: entry.slug,
        author: entry.author,
        price: entry.price,
        currency: entry.currency,
        coverImageUrl: entry.coverImageUrl,
        description: entry.description,
        purchaseUrl: entry.purchaseUrl,
        sortOrder: entry.sortOrder,
        isVisible: entry.isVisible,
      })),
    total,
    pageCount,
    currentPage,
  };
});

export const getAdminBook = cache(async (id) => {
  const entry = await db.orm.books.where({ id, deletedAt: null }).first();
  return entry || null;
});
