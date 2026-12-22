import { cache } from 'react';
import { Mail, User, Calendar } from 'lucide-react';

import { db } from '@/prisma/db';
import { formatSubmissionTime, shortId } from '@/lib/adminDashboard';

const PAGE_SIZE = 20;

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
  prayer: <Mail aria-hidden="true" className="size-[16px] text-admin-muted" />,
  volunteer: (
    <User aria-hidden="true" className="size-[16px] text-admin-muted" />
  ),
  registration: (
    <Calendar aria-hidden="true" className="size-[16px] text-admin-muted" />
  ),
};

export function submissionReference(type, id) {
  const config = submissionTypeConfig[type];

  if (!config) {
    return String(id);
  }

  return `${config.prefix}-${shortId(id)}`;
}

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

async function fetchSubmissions(tab, search, status, urgency) {
  const collections =
    tab === 'all'
      ? Object.keys(submissionTypeConfig)
      : [tab];

  const records = await Promise.all(
    collections.map((type) => {
      const config = submissionTypeConfig[type];

      return db.orm[config.collection]
        .where({ status: 'NEW' })
        .orderBy({ createdAt: -1 })
        .all()
        .then((list) => list.map((record) => submissionRecord(record, type)));
    }),
  );

  let submissions = records.flat().sort(
    (left, right) => right.createdAt - left.createdAt,
  );

  const query = String(search ?? '').trim().toLowerCase();

  if (query) {
    submissions = submissions.filter((submission) => {
      const reference = String(submission.reference).toLowerCase();

      return (
        reference.includes(query) ||
        submission.name.toLowerCase().includes(query) ||
        submission.email.toLowerCase().includes(query) ||
        submission.title.toLowerCase().includes(query)
      );
    });
  }

  if (status === 'new') {
    submissions = submissions.filter((submission) => !submission.urgent);
  } else if (status === 'urgent') {
    submissions = submissions.filter((submission) => submission.urgent);
  }

  if (urgency === 'urgent') {
    submissions = submissions.filter((submission) => submission.urgent);
  }

  return submissions;
}

export const getSubmissions = cache(async (filters) => {
  const {
    tab = 'all',
    search = '',
    status = 'all',
    urgency = 'all',
    page = 1,
    pageSize = PAGE_SIZE,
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
});

export const getNewSubmissionsCount = cache(async () => {
  const [prayer, volunteer, registration] = await Promise.all([
    db.orm.prayer_requests.where({ status: 'NEW' }).all(),
    db.orm.volunteer_applications.where({ status: 'NEW' }).all(),
    db.orm.event_registrations.where({ status: 'NEW' }).all(),
  ]);

  return prayer.length + volunteer.length + registration.length;
});

export const getSubmission = cache(async (id) => {
  const { getAdminSubmission } = await import('@/lib/adminDashboard');

  for (const type of Object.keys(submissionTypeConfig)) {
    const record = await getAdminSubmission(id, type);

    if (record) {
      return record;
    }
  }

  return null;
});

export { fetchSubmissions };
