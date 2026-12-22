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

export const lines = [
  {
    id: 'pl-00000001',
    name: 'Mountain Top Prayer Line',
    frequency: 'DAILY',
    scheduleNote: null,
    dialNumber: '000-000-0001',
    accessCode: '0001',
    isActive: true,
    sortOrder: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
  },
  {
    id: 'pl-00000002',
    name: 'Morning Dew Prayer Line',
    frequency: 'WEEKLY',
    scheduleNote: 'Every Friday at 6 PM',
    dialNumber: '000-000-0002',
    accessCode: '0002',
    isActive: true,
    sortOrder: 2,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40),
  },
  {
    id: 'pl-00000003',
    name: 'Night Watch Prayer Line',
    frequency: 'MONTHLY',
    scheduleNote: null,
    dialNumber: '000-000-0003',
    accessCode: '0003',
    isActive: false,
    sortOrder: 3,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
  },
];

export const getAdminPrayerLines = async (filters) => {
  const {
    search = '',
    availability = 'all',
    page = 1,
    pageSize = 10,
  } = filters;
  let list = [...lines];

  if (availability !== 'all') {
    list = list.filter((line) => line.isActive === (availability === 'active'));
  }

  const query = String(search ?? '').trim();
  if (query) {
    const needle = query.toLowerCase();
    list = list.filter(
      (line) =>
        line.name.toLowerCase().includes(needle) ||
        frequencyLabel(line.frequency).toLowerCase().includes(needle) ||
        (line.scheduleNote ?? '').toLowerCase().includes(needle) ||
        (line.dialNumber ?? '').toLowerCase().includes(needle) ||
        (line.accessCode ?? '').toLowerCase().includes(needle),
    );
  }

  list = [...list].sort((a, b) => a.sortOrder - b.sortOrder);

  const total = list.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    lines: list
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map((line) => ({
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
};

export const getAdminPrayerLine = async (id) => {
  let line;
  try {
    line = lines.find((l) => String(l.id) === String(id));
  } catch {
    line = null;
  }
  return line || null;
};

export const getAdminPrayerLinesCount = async () => {
  return lines.length;
};
