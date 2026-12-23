const NOW = new Date();

function pad(n) {
  return String(n).padStart(2, '0');
}

function iso(offsetDays, offsetHours = 0) {
  const d = new Date(NOW);
  d.setDate(d.getDate() + offsetDays);
  d.setHours(d.getHours() + offsetHours);
  return d.toISOString();
}

const events = [
  {
    id: 'evt-00000001',
    title: 'Sample Sunday Worship',
    slug: 'sample-sunday-worship',
    category: 'LITURGICAL',
    summary: 'A weekly worship gathering for the community.',
    description: 'Join us for our weekly Sunday worship service in the main hall.',
    startDate: iso(7, 9),
    endDate: iso(7, 11),
    venue: 'Main Sanctuary',
    fee: 0,
    currency: 'NGN',
    capacity: 120,
    registrationUrl: null,
    bannerImageUrl: null,
    status: 'PUBLISHED',
    publishedAt: iso(-30),
    deletedAt: null,
    createdAt: iso(-40),
    updatedAt: iso(-40),
  },
  {
    id: 'evt-00000002',
    title: 'Youth Prayer Retreat',
    slug: 'youth-prayer-retreat',
    category: 'RETREAT',
    summary: 'A weekend retreat for young people.',
    description: 'A quiet weekend away focused on prayer and fellowship for youth.',
    startDate: iso(21, 10),
    endDate: iso(23, 16),
    venue: 'Hilltop Centre',
    fee: 5000,
    currency: 'NGN',
    capacity: 40,
    registrationUrl: 'https://example.test/retreat',
    bannerImageUrl: null,
    status: 'DRAFT',
    publishedAt: null,
    deletedAt: null,
    createdAt: iso(-20),
    updatedAt: iso(-20),
  },
  {
    id: 'evt-00000003',
    title: 'Christmas Carol Service',
    slug: 'christmas-carol-service',
    category: 'CONVENTION',
    summary: 'Annual carol service with readings and music.',
    description: 'Celebrate the season with carols, scripture readings and fellowship.',
    startDate: iso(45, 17),
    endDate: iso(45, 19),
    venue: 'Main Sanctuary',
    fee: 0,
    currency: 'NGN',
    capacity: 200,
    registrationUrl: null,
    bannerImageUrl: null,
    status: 'PUBLISHED',
    publishedAt: iso(-10),
    deletedAt: null,
    createdAt: iso(-15),
    updatedAt: iso(-15),
  },
];

import { fetchSubmissions } from './submissions';
import { getPendingPhotos } from './gallery';

function formatDate(date, includeTime = false) {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(includeTime
      ? {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        }
      : {}),
    timeZone: 'Africa/Lagos',
  }).format(date);
}

function formatSubmissionTime(date) {
  const today = new Date();
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  if (date >= startOfToday) {
    return `Today · ${new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Africa/Lagos',
    }).format(date)}`;
  }

  if (date >= startOfYesterday) {
    return `Yesterday · ${new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Africa/Lagos',
    }).format(date)}`;
  }

  return formatDate(date, true);
}

function shortId(id) {
  return String(id).slice(-4).toUpperCase();
}

export { formatSubmissionTime, shortId };

const submissionTypeConfig = {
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

export async function getAdminDashboardData() {
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);

  const publishedEvents = events
    .filter((e) => e.status === 'PUBLISHED' && !e.deletedAt)
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  const draftEvents = events.filter((e) => e.status === 'DRAFT' && !e.deletedAt);

  const [prayerRequests, volunteerApplications, eventRegistrations] =
    await Promise.all([
      fetchSubmissions('prayer', '', 'all', 'all'),
      fetchSubmissions('volunteer', '', 'all', 'all'),
      fetchSubmissions('registration', '', 'all', 'all'),
    ]);

  const pendingPhotos = await getPendingPhotos();

  const upcomingEvents = publishedEvents
    .filter((event) => new Date(event.startDate) >= dayStart)
    .slice(0, 3)
    .map((event) => ({
      id: event.id,
      title: event.title,
      date: formatDate(new Date(event.startDate), true),
      status: event.status,
    }));

  const upcomingEventCount = publishedEvents.filter(
    (event) => new Date(event.startDate) >= dayStart,
  ).length;

  const submissions = [
    ...prayerRequests.map((request) => ({
      id: request.id,
      title: `Prayer request #PR-${shortId(request.id)}`,
      date: formatSubmissionTime(request.createdAt),
      tag: request.urgent ? 'Urgent' : 'New',
      urgent: request.urgent,
      type: 'prayer',
      createdAt: request.createdAt,
    })),
    ...volunteerApplications.map((application) => ({
      id: application.id,
      title: `Volunteer application #VA-${shortId(application.id)}`,
      date: formatSubmissionTime(application.createdAt),
      tag: 'New',
      urgent: false,
      type: 'volunteer',
      createdAt: application.createdAt,
    })),
    ...eventRegistrations.map((registration) => ({
      id: registration.id,
      title: `Event registration #ER-${shortId(registration.id)}`,
      date: formatSubmissionTime(registration.createdAt),
      tag: 'New',
      urgent: false,
      type: 'registration',
      createdAt: registration.createdAt,
    })),
  ]
    .sort((left, right) => right.createdAt - left.createdAt)
    .slice(0, 3);

  return {
    metrics: {
      upcomingEvents: upcomingEventCount,
      newSubmissions:
        prayerRequests.length +
        volunteerApplications.length +
        eventRegistrations.length,
      urgentSubmissions: prayerRequests.filter((request) => request.urgent)
        .length,
      draftContent: draftEvents.length,
      pendingPhotos: pendingPhotos.length,
    },
    upcomingEvents,
    submissions,
    todayLabel: new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Africa/Lagos',
    }).format(new Date()),
  };
}

export async function getAdminSubmission(id, type) {
  const config = submissionTypeConfig[type];
  if (!config) return null;

  const all = await fetchSubmissions(type, '', 'all', 'all');
  const record = all.find((r) => String(r.id) === String(id));
  if (!record) return null;

  return {
    id: record.id,
    type,
    title: `${config.label} #${config.prefix}-${shortId(record.id)}`,
    label: config.label,
    date: formatSubmissionTime(record.createdAt),
    tag: type === 'prayer' && record.urgent ? 'Urgent' : 'New',
    urgent: type === 'prayer' ? record.urgent : false,
    createdAt: record.createdAt,
  };
}
