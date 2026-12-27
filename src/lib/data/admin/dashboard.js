import "server-only";

import { acc } from "@prisma/orm-mongo/query-builder";

import { db } from "@/prisma/db";
import { requireUser } from "@/lib/auth";
import { formatEventDate, formatSubmissionTime } from "@/lib/date";
import { submissionReference } from "@/lib/data/admin/submissions";
import { getSubmission } from "@/lib/data/admin/submissions";
import {
  databaseError,
  logServerError,
} from "@/lib/errors";

async function countRows(root, ...matches) {
  const runtime = await db.runtime();
  let query = db.query.from(root);
  for (const match of matches) query = query.match(match);
  const plan = query
    .group(() => ({ _id: null, total: acc.count() }))
    .build();
  const rows = await runtime.query(plan);
  return Number(rows[0]?.total ?? 0);
}

async function upcomingEvents() {
  const events = await db.orm.events
    .where({ status: "PUBLISHED", deletedAt: null })
    .orderBy({ startDate: 1 })
    .limit(30)
    .all();
  return events
    .filter((event) => new Date(event.startDate).getTime() >= Date.now())
    .slice(0, 3)
    .map((event) => ({
      id: String(event.id),
      title: event.title,
      date: formatEventDate(event.startDate),
      status: event.status,
    }));
}

async function recentSubmissions() {
  const [prayers, volunteers, registrations] = await Promise.all([
    db.orm.prayer_requests
      .where({ status: "NEW" })
      .orderBy({ createdAt: -1 })
      .limit(3)
      .all(),
    db.orm.volunteer_applications
      .where({ status: "NEW" })
      .orderBy({ createdAt: -1 })
      .limit(3)
      .all(),
    db.orm.event_registrations
      .where({ status: "NEW" })
      .orderBy({ createdAt: -1 })
      .limit(3)
      .all(),
  ]);
  return [
    ...prayers.map((record) => ({
      id: String(record.id),
      type: "prayer",
      title: `Prayer request #${submissionReference("prayer", record.id)}`,
      date: formatSubmissionTime(record.createdAt),
      tag: record.isUrgent ? "Urgent" : "New",
      urgent: Boolean(record.isUrgent),
      createdAt: record.createdAt,
    })),
    ...volunteers.map((record) => ({
      id: String(record.id),
      type: "volunteer",
      title: `Volunteer application #${submissionReference("volunteer", record.id)}`,
      date: formatSubmissionTime(record.createdAt),
      tag: "New",
      urgent: false,
      createdAt: record.createdAt,
    })),
    ...registrations.map((record) => ({
      id: String(record.id),
      type: "registration",
      title: `Event registration #${submissionReference("registration", record.id)}`,
      date: formatSubmissionTime(record.createdAt),
      tag: "New",
      urgent: false,
      createdAt: record.createdAt,
    })),
  ]
    .sort(
      (left, right) =>
        new Date(right.createdAt).getTime() -
        new Date(left.createdAt).getTime(),
    )
    .slice(0, 3);
}

async function recentActivity(role) {
  const records = await db.orm.audit_logs
    .orderBy({ createdAt: -1 })
    .limit(12)
    .all();
  const privateEntities = new Set([
    "PrayerRequest",
    "VolunteerApplication",
    "EventRegistration",
    "User",
    "SiteSettings",
  ]);
  return records
    .filter((record) => role === "ADMIN" || !privateEntities.has(record.entity))
    .slice(0, 5)
    .map((record) => ({
      id: String(record.id),
      action: record.action,
      entity: record.entity,
      summary: record.summary || `${record.action} ${record.entity}`,
      date: formatSubmissionTime(record.createdAt),
    }));
}

export async function getAdminDashboardData() {
  const user = await requireUser();
  const isAdmin = user.role === "ADMIN";
  try {
    const [
      upcomingEventCount,
      draftEvents,
      hiddenMinistries,
      hiddenBooks,
      hiddenTeam,
      draftCollections,
      pendingTestimonials,
      pendingPhotos,
      newPrayers,
      newVolunteers,
      newRegistrations,
      urgentPrayers,
      events,
      submissions,
      activity,
    ] = await Promise.all([
      countRows(
        "events",
        (field) => field.status.eq("PUBLISHED"),
        (field) => field.deletedAt.eq(null),
        (field) => field.startDate.gte(new Date()),
      ),
      countRows(
        "events",
        (field) => field.status.eq("DRAFT"),
        (field) => field.deletedAt.eq(null),
      ),
      countRows(
        "ministries",
        (field) => field.isVisible.eq(false),
        (field) => field.deletedAt.eq(null),
      ),
      countRows(
        "books",
        (field) => field.isVisible.eq(false),
        (field) => field.deletedAt.eq(null),
      ),
      countRows(
        "team_members",
        (field) => field.isVisible.eq(false),
        (field) => field.deletedAt.eq(null),
      ),
      countRows(
        "gallery_collections",
        (field) => field.isPublished.eq(false),
        (field) => field.deletedAt.eq(null),
      ),
      countRows(
        "testimonials",
        (field) => field.status.eq("PENDING"),
        (field) => field.deletedAt.eq(null),
      ),
      countRows(
        "gallery_photos",
        (field) => field.status.eq("PENDING"),
        (field) => field.deletedAt.eq(null),
      ),
      isAdmin
        ? countRows("prayer_requests", (field) => field.status.eq("NEW"))
        : Promise.resolve(0),
      isAdmin
        ? countRows("volunteer_applications", (field) =>
            field.status.eq("NEW"),
          )
        : Promise.resolve(0),
      isAdmin
        ? countRows("event_registrations", (field) => field.status.eq("NEW"))
        : Promise.resolve(0),
      isAdmin
        ? countRows(
            "prayer_requests",
            (field) => field.status.eq("NEW"),
            (field) => field.isUrgent.eq(true),
          )
        : Promise.resolve(0),
      upcomingEvents(),
      isAdmin ? recentSubmissions() : Promise.resolve([]),
      recentActivity(user.role),
    ]);

    return {
      role: user.role,
      metrics: {
        upcomingEvents: upcomingEventCount,
        newSubmissions: newPrayers + newVolunteers + newRegistrations,
        urgentSubmissions: urgentPrayers,
        draftContent:
          draftEvents +
          hiddenMinistries +
          hiddenBooks +
          hiddenTeam +
          draftCollections +
          pendingTestimonials,
        pendingPhotos,
        pendingTestimonials,
      },
      upcomingEvents: events,
      submissions,
      activity,
      todayLabel: new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Africa/Lagos",
      }).format(new Date()),
    };
  } catch (error) {
    logServerError(error, { action: "getAdminDashboardData" });
    throw databaseError();
  }
}

export async function getAdminSubmission(id, type) {
  const user = await requireUser();
  if (user.role !== "ADMIN") return null;
  return getSubmission(id, type);
}
