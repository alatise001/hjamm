const FREQUENCY_LABELS = { DAILY: 'Daily', WEEKLY: 'Weekly', MONTHLY: 'Monthly' };

export function frequencyLabel(frequency) {
  return FREQUENCY_LABELS[frequency] ?? frequency;
}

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

export const entries = [
  {
    id: 'se-00000001',
    title: 'Morning Devotion',
    description: 'Daily morning prayer and reflection.',
    time: '06:00',
    timezone: 'Africa/Lagos',
    daysOfWeek: [1, 2, 3, 4, 5],
    onDate: null,
    youtubeUrl: null,
    isActive: true,
    sortOrder: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
  },
  {
    id: 'se-00000002',
    title: 'Sunday Service',
    description: 'Weekly worship service.',
    time: '09:00',
    timezone: 'Africa/Lagos',
    daysOfWeek: [0],
    onDate: null,
    youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    isActive: true,
    sortOrder: 2,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 50),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 50),
  },
  {
    id: 'se-00000003',
    title: 'Special Midweek Teaching',
    description: 'One-time teaching session.',
    time: '18:00',
    timezone: 'Africa/Lagos',
    daysOfWeek: [],
    onDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 10).toISOString().split('T')[0],
    youtubeUrl: null,
    isActive: true,
    sortOrder: 3,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
  },
];

export const getAdminScheduleEntries = async (filters) => {
  const {
    search = '',
    tab = 'all',
    status = 'all',
    page = 1,
    pageSize = 10,
  } = filters;
  let list = [...entries];

  if (tab === 'recurring') {
    list = list.filter((e) => !e.onDate && e.daysOfWeek && e.daysOfWeek.length > 0);
  } else if (tab === 'one-time') {
    list = list.filter((e) => Boolean(e.onDate));
  }

  if (status === 'published') {
    list = list.filter((e) => e.isActive === true);
  } else if (status === 'draft') {
    list = list.filter((e) => e.isActive === false);
  }

  const query = String(search ?? '').trim();
  if (query) {
    const needle = query.toLowerCase();
    list = list.filter(
      (e) =>
        e.title.toLowerCase().includes(needle) ||
        (e.description ?? '').toLowerCase().includes(needle) ||
        recurrenceFor(e).toLowerCase().includes(needle),
    );
  }

  list = [...list].sort((a, b) => a.sortOrder - b.sortOrder);

  const total = list.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    entries: list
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
};

export const getAdminScheduleEntry = async (id) => {
  const entry = entries.find((e) => String(e.id) === String(id));
  return entry || null;
};

export const getAdminScheduleEntriesCount = async () => {
  return entries.length;
};
