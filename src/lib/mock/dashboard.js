import { events } from './events';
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
