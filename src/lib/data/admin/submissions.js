import "server-only";

import { cache } from "react";

import { db } from "@/prisma/db";
import { requireRole } from "@/lib/auth";
import { isObjectIdString } from "@/lib/defaults";
import { appendAuditLog } from "@/lib/data/admin/audit";
import {
  databaseError,
  forbidden,
  logServerError,
  notFound,
  validationError,
} from "@/lib/errors";
import { formatSubmissionTime } from "@/lib/date";

export const submissionTypeConfig = {
  prayer: {
    label: "Prayer request",
    prefix: "PR",
    statuses: ["NEW", "PRAYED_FOR", "HANDLED"],
  },
  volunteer: {
    label: "Volunteer application",
    prefix: "VA",
    statuses: ["NEW", "IN_PROGRESS", "HANDLED"],
  },
  registration: {
    label: "Event registration",
    prefix: "ER",
    statuses: ["NEW", "IN_PROGRESS", "HANDLED"],
  },
};

export const submissionTypeIcons = {
  prayer: null,
  volunteer: null,
  registration: null,
};

function shortId(id) {
  return String(id).slice(-4).toUpperCase();
}

export function submissionReference(type, id) {
  const config = submissionTypeConfig[type];
  return `${config?.prefix ?? "SUB"}-${shortId(id)}`;
}

function statusLabel(status) {
  return status === "IN_PROGRESS"
    ? "In progress"
    : status === "PRAYED_FOR"
      ? "Prayed for"
      : status === "HANDLED"
        ? "Handled"
        : "New";
}

function normalizeSubmission(record, type) {
  const config = submissionTypeConfig[type];
  return {
    id: String(record.id),
    type,
    title: `${config.label} #${submissionReference(type, record.id)}`,
    label: config.label,
    reference: submissionReference(type, record.id),
    date: formatSubmissionTime(record.createdAt),
    status: record.status,
    statusLabel: statusLabel(record.status),
    urgent: type === "prayer" ? Boolean(record.isUrgent) : false,
    name: record.name ?? "",
    email: record.email ?? "",
    phone: record.phone ?? "",
    message: record.message ?? "",
    guests: record.guests ?? null,
    ministryName: record.ministry?.name ?? "",
    eventTitle: record.event?.title ?? "",
    eventDate: record.event?.startDate ?? null,
    eventVenue: record.event?.venue ?? "",
    handledAt: record.handledAt ?? null,
    handledById: record.handledById ? String(record.handledById) : null,
    createdAt: record.createdAt,
  };
}

async function requireAdmin() {
  const user = await requireRole("ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

export async function fetchSubmissions({
  type = "all",
  search = "",
  status = "all",
  urgency = "all",
  days = "all",
} = {}) {
  await requireAdmin();
  const allowedTypes = ["all", "prayer", "volunteer", "registration"];
  if (!allowedTypes.includes(type)) type = "all";
  const query = typeof search === "string" ? search.trim().toLowerCase() : "";
  const dayCount = Number(days);
  const fromDate =
    Number.isFinite(dayCount) && dayCount > 0
      ? new Date(Date.now() - dayCount * 24 * 60 * 60 * 1000)
      : null;

  try {
    const [prayers, volunteers, registrations] = await Promise.all([
      type === "all" || type === "prayer"
        ? db.orm.prayer_requests.all()
        : Promise.resolve([]),
      type === "all" || type === "volunteer"
        ? db.orm.volunteer_applications.include("ministry").all()
        : Promise.resolve([]),
      type === "all" || type === "registration"
        ? db.orm.event_registrations.include("event").all()
        : Promise.resolve([]),
    ]);

    return [
      ...prayers.map((record) => normalizeSubmission(record, "prayer")),
      ...volunteers.map((record) => normalizeSubmission(record, "volunteer")),
      ...registrations.map((record) =>
        normalizeSubmission(record, "registration"),
      ),
    ]
      .filter(
        (submission) =>
          !fromDate || new Date(submission.createdAt) >= fromDate,
      )
      .filter((submission) => status === "all" || submission.status === status)
      .filter(
        (submission) =>
          urgency === "all" ||
          (urgency === "urgent" && submission.urgent) ||
          (urgency === "regular" && !submission.urgent),
      )
      .filter(
        (submission) =>
          !query ||
          submission.reference.toLowerCase().includes(query) ||
          submission.title.toLowerCase().includes(query) ||
          submission.name.toLowerCase().includes(query) ||
          submission.email.toLowerCase().includes(query),
      )
      .sort(
        (left, right) =>
          new Date(right.createdAt).getTime() -
          new Date(left.createdAt).getTime(),
      );
  } catch (error) {
    logServerError(error, { action: "fetchSubmissions" });
    throw databaseError();
  }
}

export async function getSubmissions({
  tab = "all",
  search = "",
  status = "all",
  urgency = "all",
  page = 1,
  pageSize = 5,
  days = "all",
} = {}) {
  const records = await fetchSubmissions({
    type: tab,
    search,
    status,
    urgency,
    days,
  });
  const limit = Math.min(Math.max(1, Number(pageSize) || 5), 100);
  const total = records.length;
  const pageCount = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), pageCount);
  return {
    submissions: records.slice(
      (currentPage - 1) * limit,
      currentPage * limit,
    ),
    total,
    pageCount,
    currentPage,
  };
}

export async function getNewSubmissionsCount() {
  const records = await fetchSubmissions({ type: "all", status: "NEW" });
  return records.length;
}

export const getSubmission = cache(async function getSubmission(id, type) {
  await requireAdmin();
  if (!isObjectIdString(id)) throw validationError("Invalid submission id.");
  if (!submissionTypeConfig[type]) throw validationError("Invalid submission type.");

  try {
    let record;
    if (type === "prayer") {
      record = await db.orm.prayer_requests.where({ id }).first();
    } else if (type === "volunteer") {
      record = await db.orm.volunteer_applications
        .where({ id })
        .include("ministry")
        .first();
    } else {
      record = await db.orm.event_registrations
        .where({ id })
        .include("event")
        .first();
    }
    return record ? normalizeSubmission(record, type) : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getSubmission", type });
    throw databaseError();
  }
});

export async function updateSubmissionData({
  id,
  type,
  status,
  urgent,
}) {
  const actor = await requireAdmin();
  if (!isObjectIdString(id)) throw validationError("Invalid submission id.");
  const config = submissionTypeConfig[type];
  if (!config || !config.statuses.includes(status)) {
    throw validationError("Invalid submission status.");
  }
  if (!(await getSubmission(id, type))) throw notFound();

  const data = {
    status,
    handledAt: status === "NEW" ? null : new Date(),
    handledById: status === "NEW" ? null : String(actor.id),
  };
  if (type === "prayer" && typeof urgent === "boolean") {
    data.isUrgent = urgent;
  }

  try {
    if (type === "prayer") {
      await db.orm.prayer_requests.where({ id }).update(data);
    } else if (type === "volunteer") {
      await db.orm.volunteer_applications.where({ id }).update(data);
    } else {
      await db.orm.event_registrations.where({ id }).update(data);
    }
    await appendAuditLog({
      userId: String(actor.id),
      action: "UPDATE",
      entity: config.label,
      entityId: id,
      summary: `Updated ${config.label.toLowerCase()} status to ${status}.`,
    });
    return getSubmission(id, type);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateSubmissionData", type });
    throw databaseError();
  }
}

export function csvEscape(value) {
  let text = String(value ?? "");
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}
