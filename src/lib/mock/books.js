export const books = [
  {
    id: 'bk-00000001',
    title: 'Living Faith',
    slug: 'living-faith',
    author: 'Sample Author One',
    price: 2500,
    currency: 'NGN',
    coverImageUrl: null,
    description: 'A guide to growing in daily faith.',
    purchaseUrl: null,
    sortOrder: 1,
    isVisible: true,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
  },
  {
    id: 'bk-00000002',
    title: 'Prayer That Works',
    slug: 'prayer-that-works',
    author: 'Sample Author Two',
    price: 3000,
    currency: 'NGN',
    coverImageUrl: null,
    description: 'Practical steps for a consistent prayer life.',
    purchaseUrl: 'https://example.test/book2',
    sortOrder: 2,
    isVisible: true,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40),
  },
  {
    id: 'bk-00000003',
    title: 'Servant Leadership',
    slug: 'servant-leadership',
    author: 'Sample Author Three',
    price: 3500,
    currency: 'NGN',
    coverImageUrl: null,
    description: 'Leading like Christ in the home and workplace.',
    purchaseUrl: null,
    sortOrder: 3,
    isVisible: false,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
  },
];

const TAB_VALUES = ['all', 'visible', 'hidden'];
const STATUS_VALUES = ['all', 'visible', 'hidden'];
const ORDER_VALUES = ['default', 'title-asc'];

export const getAdminBooks = async (filters) => {
  const {
    search = '',
    tab = 'all',
    status = 'all',
    order = 'default',
    page = 1,
    pageSize = 10,
  } = filters;
  const safeTab = TAB_VALUES.includes(tab) ? tab : 'all';
  const safeStatus = STATUS_VALUES.includes(status) ? status : 'all';
  const safeOrder = ORDER_VALUES.includes(order) ? order : 'default';

  let list = books.filter((b) => !b.deletedAt);

  if (safeTab === 'visible') list = list.filter((b) => b.isVisible === true);
  if (safeTab === 'hidden') list = list.filter((b) => b.isVisible === false);
  if (safeStatus === 'visible') list = list.filter((b) => b.isVisible === true);
  if (safeStatus === 'hidden') list = list.filter((b) => b.isVisible === false);

  const query = String(search ?? '').trim();
  if (query) {
    const needle = query.toLowerCase();
    list = list.filter(
      (b) =>
        b.title.toLowerCase().includes(needle) ||
        (b.author ?? '').toLowerCase().includes(needle) ||
        (b.description ?? '').toLowerCase().includes(needle),
    );
  }

  if (safeOrder === 'title-asc') {
    list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  } else {
    list = [...list].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title),
    );
  }

  const total = list.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    entries: list
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map((b) => ({
        id: b.id,
        title: b.title,
        slug: b.slug,
        author: b.author,
        price: b.price,
        currency: b.currency,
        coverImageUrl: b.coverImageUrl,
        description: b.description,
        purchaseUrl: b.purchaseUrl,
        sortOrder: b.sortOrder,
        isVisible: b.isVisible,
      })),
    total,
    pageCount,
    currentPage,
  };
};

export const getAdminBook = async (id) => {
  const entry = books.find((b) => String(b.id) === String(id) && !b.deletedAt);
  return entry || null;
};
