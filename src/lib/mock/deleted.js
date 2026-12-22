const PAGE_SIZE = 5;
const RECOVERY_DAYS = 30;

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

const deletedItems = [
  {
    id: 'del-00000001',
    title: 'Old Easter Event',
    module: 'Events',
    collection: 'events',
    typeLabel: 'Website event',
    contentType: 'Event',
    deletedOn: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    deletedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    timeRemaining: '25 days',
  },
  {
    id: 'del-00000002',
    title: 'Former Choir Item',
    module: 'Ministries',
    collection: 'ministries',
    typeLabel: 'Ministry',
    contentType: 'Ministry',
    deletedOn: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    deletedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12),
    timeRemaining: '18 days',
  },
  {
    id: 'del-00000003',
    title: 'Sample Gallery Photo',
    module: 'Gallery photos',
    collection: 'gallery_photos',
    typeLabel: 'Gallery photo',
    contentType: 'Gallery photo',
    deletedOn: new Date(Date.now() - 1000 * 60 * 60 * 24 * 35).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    deletedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 35),
    timeRemaining: 'Expired',
  },
];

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

export const getDeletedRecords = async (filters) => {
  const { search = '', type = '', page = 1 } = filters;
  const query = String(search ?? '').trim();
  const safeType = type || '';
  const pageNumber = Math.max(1, Number(page) || 1);

  let records = deletedItems.map((r) => ({
    ...r,
    timeRemaining: timeRemaining(r.deletedAt),
    deletedOn: formatDeletedOn(r.deletedAt),
  }));

  if (query) {
    records = records.filter((r) =>
      String(r.title).toLowerCase().includes(query.toLowerCase()),
    );
  }
  if (safeType) {
    records = records.filter((r) => r.contentType === safeType);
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
};

export const getRestorableItem = async (id) => {
  const item = deletedItems.find((r) => r.id === id);
  if (!item) return null;
  return {
    id: item.id,
    title: item.title,
    module: item.module,
    collection: item.collection,
    typeLabel: item.typeLabel,
    contentType: item.contentType,
    status: null,
    deletedAt: item.deletedAt,
  };
};

export const getDeletedItem = async (id) => {
  const item = deletedItems.find((r) => r.id === id && r.deletedAt);
  if (!item) return null;
  return {
    id: item.id,
    title: item.title,
    module: item.module,
    collection: item.collection,
    typeLabel: item.typeLabel,
    contentType: item.contentType,
    deletedOn: formatDeletedOn(item.deletedAt),
    timeRemaining: timeRemaining(item.deletedAt),
  };
};
