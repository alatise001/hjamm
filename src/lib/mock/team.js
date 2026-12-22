const TABS = ['leadership', 'testimonials'];
const ORDERS = ['default', 'name-asc', 'name-desc', 'newest'];

const teamMembers = [
  {
    id: 'tm-00000001',
    name: 'Sample Leader One',
    title: 'Senior Pastor',
    bio: 'Oversees the ministry vision and teaching.',
    photoUrl: null,
    sortOrder: 1,
    isVisible: true,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
  },
  {
    id: 'tm-00000002',
    name: 'Sample Leader Two',
    title: 'Admin Pastor',
    bio: 'Coordinates operations and outreach.',
    photoUrl: null,
    sortOrder: 2,
    isVisible: true,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 50),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 50),
  },
];

const testimonials = [
  {
    id: 'ts-00000001',
    authorName: 'Sample Member One',
    authorRole: 'Member',
    quote: 'This ministry has been a blessing to my family.',
    sortOrder: 1,
    status: 'APPROVED',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    deletedAt: null,
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
  },
  {
    id: 'ts-00000002',
    authorName: 'Sample Member Two',
    authorRole: 'Member',
    quote: 'I found community and prayer support here.',
    sortOrder: 2,
    status: 'PENDING',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
    deletedAt: null,
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
  },
];

function sortRows(rows, order, nameKey) {
  const copy = [...rows];
  switch (order) {
    case 'name-asc':
      return copy.sort((a, b) => a[nameKey].localeCompare(b[nameKey]));
    case 'name-desc':
      return copy.sort((a, b) => b[nameKey].localeCompare(a[nameKey]));
    case 'newest':
      return copy.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    default:
      return copy.sort(
        (a, b) => a.sortOrder - b.sortOrder || a[nameKey].localeCompare(b[nameKey]),
      );
  }
}

export const getAdminTeam = async (filters) => {
  const { tab = 'leadership', search = '', order = 'default', page = 1 } = filters;
  const activeTab = TABS.includes(tab) ? tab : 'leadership';
  const safeOrder = ORDERS.includes(order) ? order : 'default';
  const query = String(search ?? '').trim();
  const pageNumber = Math.max(1, Number(page) || 1);

  const pendingCount = testimonials.filter((row) => row.status === 'PENDING').length;

  let rows;
  if (activeTab === 'testimonials') {
    rows = [...testimonials];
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
    rows = [...teamMembers].filter((m) => !m.deletedAt);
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
  const pageCount = Math.max(1, Math.ceil(total / 10));
  const currentPage = Math.min(pageNumber, pageCount);

  const entries = rows
    .slice((currentPage - 1) * 10, currentPage * 10)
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
};

export const getAdminTestimonials = async () => {
  const rows = testimonials.filter((t) => !t.deletedAt);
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
};

export const getAdminTeamMember = async (id) => {
  const profile = teamMembers.find(
    (m) => String(m.id) === String(id) && !m.deletedAt,
  );
  return profile || null;
};

export const getAdminTestimonial = async (id) => {
  const testimonial = testimonials.find(
    (t) => String(t.id) === String(id) && !t.deletedAt,
  );
  return testimonial || null;
};
