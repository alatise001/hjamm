import { cache } from 'react';

import { db } from '@/prisma/db';

const PAGE_SIZE = 10;
const TABS = ['leadership', 'testimonials'];
const ORDERS = ['default', 'name-asc', 'name-desc', 'newest'];

function sortRows(rows, order, nameKey) {
  const copy = [...rows];

  switch (order) {
    case 'name-asc':
      return copy.sort((a, b) => a[nameKey].localeCompare(b[nameKey]));
    case 'name-desc':
      return copy.sort((a, b) => b[nameKey].localeCompare(a[nameKey]));
    case 'newest':
      return copy.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      );
    default:
      return copy.sort(
        (a, b) =>
          a.sortOrder - b.sortOrder || a[nameKey].localeCompare(b[nameKey]),
      );
  }
}

export const getAdminTeam = cache(async (filters) => {
  const { tab = 'leadership', search = '', order = 'default', page = 1 } = filters;
  const activeTab = TABS.includes(tab) ? tab : 'leadership';
  const safeOrder = ORDERS.includes(order) ? order : 'default';
  const query = String(search ?? '').trim();
  const pageNumber = Math.max(1, Number(page) || 1);

  const testimonialRows =
    await db.orm.testimonials.where({ deletedAt: null }).all();
  const pendingCount = testimonialRows.filter(
    (row) => row.status === 'PENDING',
  ).length;

  let rows;

  if (activeTab === 'testimonials') {
    rows = testimonialRows;

    if (query) {
      const needle = query.toLowerCase();
      rows = rows.filter(
        (row) =>
          row.authorName.toLowerCase().includes(needle) ||
          (row.authorRole ?? '').toLowerCase().includes(needle) ||
          row.quote.toLowerCase().includes(needle),
      );
    }

    rows = sortRows(rows, safeOrder, 'authorName');
  } else {
    rows = await db.orm.team_members.where({ deletedAt: null }).all();

    if (query) {
      const needle = query.toLowerCase();
      rows = rows.filter(
        (row) =>
          row.name.toLowerCase().includes(needle) ||
          row.title.toLowerCase().includes(needle) ||
          (row.bio ?? '').toLowerCase().includes(needle),
      );
    }

    rows = sortRows(rows, safeOrder, 'name');
  }

  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(pageNumber, pageCount);

  const entries = rows
    .slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    .map((row) =>
      activeTab === 'testimonials'
        ? {
            id: row.id,
            authorName: row.authorName,
            authorRole: row.authorRole,
            quote: row.quote,
            sortOrder: row.sortOrder,
            status: row.status,
            createdAt: row.createdAt,
          }
        : {
            id: row.id,
            name: row.name,
            title: row.title,
            bio: row.bio,
            photoUrl: row.photoUrl,
            sortOrder: row.sortOrder,
            isVisible: row.isVisible,
          },
    );

  return {
    entries,
    total,
    pageCount,
    currentPage,
    pendingCount,
    tab: activeTab,
  };
});

export const getAdminTestimonials = cache(async () => {
  const rows = await db.orm.testimonials.where({ deletedAt: null }).all();

  const publicEntry = (row) => ({
    id: row.id,
    authorName: row.authorName,
    authorRole: row.authorRole,
    quote: row.quote,
    sortOrder: row.sortOrder,
    status: row.status,
    createdAt: row.createdAt,
  });

  return {
    pending: rows.filter((row) => row.status === 'PENDING').map(publicEntry),
    published: rows.filter((row) => row.status === 'APPROVED').map(publicEntry),
  };
});

export const getAdminTeamMember = cache(async (id) => {
  const profile = await db.orm.team_members
    .where({ id, deletedAt: null })
    .first();

  return profile || null;
});

export const getAdminTestimonial = cache(async (id) => {
  const testimonial = await db.orm.testimonials
    .where({ id, deletedAt: null })
    .first();

  return testimonial || null;
});