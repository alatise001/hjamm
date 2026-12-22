import { formatSubmissionTime, shortId } from '@/lib/adminDashboard';

export const submissionTypeConfig = {
  prayer: {
    collection: 'prayer_requests',
    label: 'Prayer request',
    prefix: 'PR',
  },
  volunteer: {
    collection: 'volunteer_applications',
    label: 'Volunteer application',
    prefix: 'VA',
  },
  registration: {
    collection: 'event_registrations',
    label: 'Event registration',
    prefix: 'ER',
  },
};

export const submissionTypeIcons = {
  prayer: null,
  volunteer: null,
  registration: null,
};

export function submissionReference(type, id) {
  const config = submissionTypeConfig[type];
  if (!config) return String(id);
  return `${config.prefix}-${shortId(id)}`;
}

const prayers = [
  {
    id: 'pr-00000001',
    name: 'Sample Requester One',
    email: 'requester-one@example.test',
    message: 'Please pray for my family and health.',
    isUrgent: true,
    status: 'NEW',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
  },
  {
    id: 'pr-00000002',
    name: 'Sample Requester Two',
    email: 'requester-two@example.test',
    message: 'Pray for my work and travel this week.',
    isUrgent: false,
    status: 'NEW',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26),
  },
  {
    id: 'pr-00000003',
    name: 'Sample Requester Three',
    email: 'requester-three@example.test',
    message: 'Healing and strength for a loved one.',
    isUrgent: false,
    status: 'NEW',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 50),
  },
];

const volunteers = [
  {
    id: 'va-00000001',
    name: 'Sample Volunteer One',
    email: 'volunteer-one@example.test',
    message: 'I would like to help with ushering.',
    isUrgent: false,
    status: 'NEW',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
  },
  {
    id: 'va-00000002',
    name: 'Sample Volunteer Two',
    email: 'volunteer-two@example.test',
    message: 'Available to assist with the children ministry.',
    isUrgent: false,
    status: 'NEW',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 40),
  },
];

const registrations = [
  {
    id: 'er-00000001',
    name: 'Sample Attendee One',
    email: 'attendee-one@example.test',
    message: null,
    isUrgent: false,
    status: 'NEW',
    eventTitle: 'Christmas Carol Service',
    eventDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
  },
  {
    id: 'er-00000002',
    name: 'Sample Attendee Two',
    email: 'attendee-two@example.test',
    message: null,
    isUrgent: false,
    status: 'NEW',
    eventTitle: 'Youth Prayer Retreat',
    eventDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21),
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 60),
  },
];

function submissionRecord(record, type) {
  const config = submissionTypeConfig[type];
  const base = {
    id: record.id,
    type,
    title: `${config.label} #${submissionReference(type, record.id)}`,
    label: config.label,
    reference: submissionReference(type, record.id),
    date: formatSubmissionTime(record.createdAt),
    tag: type === 'prayer' && record.isUrgent ? 'Urgent' : 'New',
    urgent: type === 'prayer' ? record.isUrgent : false,
    name: record.name ?? '',
    email: record.email ?? '',
    message: record.message ?? '',
    createdAt: record.createdAt,
  };
  if (type === 'registration') {
    return {
      ...base,
      eventTitle: record.eventTitle ?? '',
      eventDate: record.eventDate ?? null,
    };
  }
  return base;
}

function allRecords() {
  return [
    ...prayers.map((r) => submissionRecord(r, 'prayer')),
    ...volunteers.map((r) => submissionRecord(r, 'volunteer')),
    ...registrations.map((r) => submissionRecord(r, 'registration')),
  ];
}

async function fetchSubmissions(tab, search, status, urgency) {
  const collections = tab === 'all' ? Object.keys(submissionTypeConfig) : [tab];
  const typeSet = new Set(collections);
  let submissions = allRecords().filter((s) => typeSet.has(s.type));

  const query = String(search ?? '').trim().toLowerCase();
  if (query) {
    submissions = submissions.filter(
      (s) =>
        s.reference.toLowerCase().includes(query) ||
        s.name.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query) ||
        s.title.toLowerCase().includes(query),
    );
  }

  if (status === 'new') {
    submissions = submissions.filter((s) => !s.urgent);
  } else if (status === 'urgent') {
    submissions = submissions.filter((s) => s.urgent);
  }

  if (urgency === 'urgent') {
    submissions = submissions.filter((s) => s.urgent);
  }

  return submissions.sort(
    (left, right) => right.createdAt - left.createdAt,
  );
}

export const getSubmissions = async (filters) => {
  const {
    tab = 'all',
    search = '',
    status = 'all',
    urgency = 'all',
    page = 1,
    pageSize = 20,
  } = filters;

  const submissions = await fetchSubmissions(tab, search, status, urgency);
  const total = submissions.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  return {
    submissions: submissions.slice(
      (currentPage - 1) * pageSize,
      currentPage * pageSize,
    ),
    total,
    pageCount,
    currentPage,
  };
};

export const getNewSubmissionsCount = async () => {
  const all = await fetchSubmissions('all', '', 'all', 'all');
  return all.filter((s) => s.urgent === false).length;
};

export const getSubmission = async (id) => {
  const all = await fetchSubmissions('all', '', 'all', 'all');
  return all.find((s) => String(s.id) === String(id)) ?? null;
};

export { fetchSubmissions };
