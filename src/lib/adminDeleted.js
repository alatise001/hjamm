import { cache } from 'react';

import { db } from '@/prisma/db';

const PAGE_SIZE = 5;

const MODEL_CONFIG = [
  {
    collection: 'events',
    module: 'Events',
    typeLabel: 'Website event',
    contentType: 'Event',
    titleField: 'title',
  },
  {
    collection: 'ministries',
    module: 'Ministries',
    typeLabel: 'Ministry',
    contentType: 'Ministry',
    titleField: 'name',
  },
  {
    collection: 'gallery_collections',
    module: 'Galleries',
    typeLabel: 'Gallery collection',
    contentType: 'Gallery',
    titleField: 'title',
  },
  {
    collection: 'gallery_photos',
    module: 'Gallery photos',
    typeLabel: 'Gallery photo',
    contentType: 'Gallery photo',
    titleField: 'caption',
  },
  {
    collection: 'books',
    module: 'Books',
    typeLabel: 'Book listing',
    contentType: 'Book',
    titleField: 'title',
  },
  {
    collection: 'team_members',
    module: 'Team members',
    typeLabel: 'Team member',
    contentType: 'Team member',
    titleField: 'name',
  },
  {
    collection: 'testimonials',
    module: 'Testimonials',
    typeLabel: 'Testimonial',
    contentType: 'Testimonial',
    titleField: 'authorName',
  },
];

const RECOVERY_DAYS = 30;

function formatDeletedOn(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function timeRemaining(deletedAt) {
  const deleted = new Date(deletedAt);
  const now = new Date();
  const daysLeft = RECOVERY_DAYS - Math.ceil((now - deleted) / (1000 * 60 * 60 * 24));
  if (daysLeft <= 0) return 'Expired';
  return `${daysLeft} days`;
}

export const getDeletedRecords = cache(async (filters) => {
  const { search = '', type = '', page = 1 } = filters;
  const query = String(search ?? '').trim();
  const safeType = type || '';
  const pageNumber = Math.max(1, Number(page) || 1);

  const records = [];

  for (const config of MODEL_CONFIG) {
    try {
      const rows = await db.orm[config.collection].all();
      for (const row of rows) {
        if (!row.deletedAt) continue;
        const title = row[config.titleField] || row.name || row.authorName || 'Untitled';
        if (query && !String(title).toLowerCase().includes(query.toLowerCase())) continue;
        if (safeType && config.contentType !== safeType) continue;

        records.push({
          id: row.id,
          title,
          module: config.module,
          collection: config.collection,
          typeLabel: config.typeLabel,
          contentType: config.contentType,
          deletedOn: formatDeletedOn(row.deletedAt),
          deletedAt: row.deletedAt,
          timeRemaining: timeRemaining(row.deletedAt),
        });
      }
    } catch {
      // Collection may not exist yet; skip gracefully.
    }
  }

  records.sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt));

  const total = records.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(pageNumber, pageCount);

  const entries = records.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  return {
    entries,
    total,
    pageCount,
    currentPage,
    search: query,
    type: safeType,
  };
});

export const getRestorableItem = cache(async (id) => {
  for (const config of MODEL_CONFIG) {
    try {
      const rows = await db.orm[config.collection].all();
      const row = rows.find((r) => r.id === id);

      if (row) {
        const title =
          row[config.titleField] || row.name || row.authorName || 'Untitled';

        return {
          id: row.id,
          title,
          module: config.module,
          collection: config.collection,
          typeLabel: config.typeLabel,
          contentType: config.contentType,
          status: row.status ?? null,
          deletedAt: row.deletedAt ?? null,
        };
      }
    } catch {
      // Collection may not exist; skip.
    }
  }

  return null;
});

export const getDeletedItem = cache(async (id) => {
  for (const config of MODEL_CONFIG) {
    try {
      const rows = await db.orm[config.collection].all();
      const row = rows.find(
        (r) => r.id === id && r.deletedAt,
      );

      if (row) {
        const title =
          row[config.titleField] || row.name || row.authorName || 'Untitled';

        return {
          id: row.id,
          title,
          module: config.module,
          collection: config.collection,
          typeLabel: config.typeLabel,
          contentType: config.contentType,
          deletedOn: formatDeletedOn(row.deletedAt),
          timeRemaining: timeRemaining(row.deletedAt),
        };
      }
    } catch {
      // Collection may not exist; skip.
    }
  }

  return null;
});
