export const ministries = [
  {
    id: 'mm-00000001',
    name: 'Ushers Ministry',
    slug: 'ushers-ministry',
    coordinatorName: 'Sample Coordinator One',
    meetingSchedule: 'Sundays 8:00 AM',
    contactPhone: '000-000-0000',
    contactEmail: 'ushers@example.test',
    sortOrder: 1,
    isVisible: true,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
  },
  {
    id: 'mm-00000002',
    name: 'Choir Ministry',
    slug: 'choir-ministry',
    coordinatorName: 'Sample Coordinator Two',
    meetingSchedule: 'Wednesdays 6:00 PM',
    contactPhone: '000-000-0001',
    contactEmail: 'choir@example.test',
    sortOrder: 2,
    isVisible: true,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 50),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 50),
  },
  {
    id: 'mm-00000003',
    name: 'Children Ministry',
    slug: 'children-ministry',
    coordinatorName: 'Sample Coordinator Three',
    meetingSchedule: 'Sundays 10:00 AM',
    contactPhone: '000-000-0002',
    contactEmail: 'children@example.test',
    sortOrder: 3,
    isVisible: false,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
  },
];

export const getAdminMinistries = async (filters) => {
  const { search = '', visibility = 'all', page = 1, pageSize = 10 } = filters;
  let list = ministries.filter((m) => !m.deletedAt);

  if (visibility !== 'all') {
    list = list.filter((m) => m.isVisible === (visibility === 'visible'));
  }

  const query = String(search ?? '').trim();
  if (query) {
    const needle = query.toLowerCase();
    list = list.filter(
      (m) =>
        m.name.toLowerCase().includes(needle) ||
        (m.coordinatorName ?? '').toLowerCase().includes(needle),
    );
  }

  list = [...list].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  const total = list.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    ministries: list
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map((m) => ({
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
};

export const getAdminMinistry = async (id) => {
  const ministry = ministries.find((m) => String(m.id) === String(id) && !m.deletedAt);
  return ministry || null;
};

export const getAdminMinistriesCount = async () => {
  return ministries.filter((m) => !m.deletedAt).length;
};
