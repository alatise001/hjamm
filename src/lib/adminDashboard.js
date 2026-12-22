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

export async function getAdminDashboardData() {
  const { db } = await import('@/prisma/db');
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);

  const [
    publishedEvents,
    draftEvents,
    prayerRequests,
    volunteerApplications,
    eventRegistrations,
    pendingPhotos,
  ] = await Promise.all([
    db.orm.events
      .where({ status: 'PUBLISHED', deletedAt: null })
      .orderBy({ startDate: 1 })
      .all(),
    db.orm.events.where({ status: 'DRAFT', deletedAt: null }).all(),
    db.orm.prayer_requests
      .where({ status: 'NEW' })
      .orderBy({ createdAt: -1 })
      .all(),
    db.orm.volunteer_applications
      .where({ status: 'NEW' })
      .orderBy({ createdAt: -1 })
      .all(),
    db.orm.event_registrations
      .where({ status: 'NEW' })
      .orderBy({ createdAt: -1 })
      .all(),
    db.orm.gallery_photos.where({ status: 'PENDING', deletedAt: null }).all(),
  ]);

  const upcomingEvents = publishedEvents
    .filter((event) => event.startDate >= dayStart)
    .slice(0, 3)
    .map((event) => ({
      id: event.id,
      title: event.title,
      date: formatDate(event.startDate, true),
      status: event.status,
    }));

  const upcomingEventCount = publishedEvents.filter(
    (event) => event.startDate >= dayStart,
  ).length;

  const submissions = [
    ...prayerRequests.map((request) => ({
      id: request.id,
      title: `Prayer request #PR-${shortId(request.id)}`,
      date: formatSubmissionTime(request.createdAt),
      tag: request.isUrgent ? 'Urgent' : 'New',
      urgent: request.isUrgent,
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
      urgentSubmissions: prayerRequests.filter((request) => request.isUrgent)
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

export async function getAdminSubmission(id, type) {
  const { db } = await import('@/prisma/db');
  const config = submissionTypeConfig[type];

  if (!config) return null;

  const record = await db.orm[config.collection].where({ id }).first();

  if (!record) return null;

  return {
    id: record.id,
    type,
    title: `${config.label} #${config.prefix}-${shortId(record.id)}`,
    label: config.label,
    date: formatSubmissionTime(record.createdAt),
    tag: type === 'prayer' && record.isUrgent ? 'Urgent' : 'New',
    urgent: type === 'prayer' ? record.isUrgent : false,
    createdAt: record.createdAt,
  };
}
