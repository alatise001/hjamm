import "server-only";

import { cache } from "react";
import { MongoFieldFilter } from "@prisma/orm-mongo/query-ast/execution";

import { db } from "@/prisma/db";
import { requireRole } from "@/lib/auth";
import {
  DEFAULTS,
  generateSlug,
  isObjectIdString,
  newId,
  slugSuffix,
  withDefaults,
} from "@/lib/defaults";
import { getEventMonthKey, parseEventDateTime } from "@/lib/date";
import { EVENT_CATEGORIES } from "@/lib/eventConstants";
import { appendAuditLog } from "@/lib/data/admin/audit";
import {
  conflict,
  databaseError,
  forbidden,
  logServerError,
  notFound,
  validationError,
} from "@/lib/errors";

const EVENT_STATUSES = ["PUBLISHED", "DRAFT", "ARCHIVED"];
const EVENT_CATEGORY_VALUES = new Set(EVENT_CATEGORIES.map(({ value }) => value));

function eventToEntry(event) {
  return { ...event, id: String(event.id) };
}

async function requireEditor() {
  const user = await requireRole("EDITOR", "ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

async function requireAdmin() {
  const user = await requireRole("ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

function parseEventDate(value, label) {
  if (value === undefined || value === null || value === "") return null;
  const parsed = parseEventDateTime(value);
  if (!parsed) throw validationError(`Invalid ${label}.`);
  return parsed;
}

async function findEventRecord(id) {
  if (!isObjectIdString(id)) throw validationError("Invalid event id.");
  return db.orm.events.where({ id }).first();
}

async function resolveSlug(title, excludeId) {
  const base = generateSlug(title);
  if (!base) throw validationError("Unable to generate a slug from the title.");

  let slug = base;
  let index = 1;

  while (index <= 50) {
    let query = db.orm.events.where({ slug });
    if (excludeId) {
      query = query.where(MongoFieldFilter.neq("id", excludeId));
    }
    const existing = await query.first();
    if (!existing) return slug;
    slug = slugSuffix(base, index);
    index += 1;
  }

  throw conflict("Unable to create a unique slug.");
}

export async function getAdminEvents({
  status = "ALL",
  search = "",
  category = "ALL",
  month = "ALL",
  page = 1,
  limit = DEFAULTS.pageSize ?? 20,
} = {}) {
  await requireEditor();

  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(Math.max(1, Number(limit) || 20), 100);
  const query = typeof search === "string" ? search.trim().toLowerCase() : "";

  try {
    const records = await db.orm.events.where({}).all();
    const filtered = records
      .filter((event) => !event.deletedAt)
      .filter((event) => status === "ALL" || event.status === status)
      .filter((event) => category === "ALL" || event.category === category)
      .filter((event) => {
        if (month === "ALL") return true;
        return getEventMonthKey(event.startDate) === month;
      })
      .filter((event) => !query || event.title.toLowerCase().includes(query))
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(pageNumber, pageCount);
    const entries = filtered
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map(eventToEntry);

    const months = Array.from(
      new Set(
        records
          .filter((event) => !event.deletedAt)
          .map((event) => getEventMonthKey(event.startDate)),
      ),
    ).sort();

    return {
      entries,
      total,
      page: currentPage,
      limit: pageSize,
      pageCount,
      months,
    };
  } catch (error) {
    logServerError(error, { action: "getAdminEvents" });
    throw databaseError();
  }
}

export const getAdminEvent = cache(async function getAdminEvent(id) {
  await requireEditor();

  try {
    const event = await findEventRecord(id);
    return event ? eventToEntry(event) : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminEvent" });
    throw databaseError();
  }
});

export async function getAdminEventBySlug(slug) {
  await requireEditor();

  if (typeof slug !== "string" || !slug) throw validationError("Invalid slug.");
  try {
    const event = await db.orm.events.where({ slug }).first();
    return event ? eventToEntry(event) : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminEventBySlug" });
    throw databaseError();
  }
}

export async function createEventData(input) {
  const user = await requireEditor();
  if (!EVENT_CATEGORY_VALUES.has(input.category)) {
    throw validationError("Invalid event category.");
  }

  const defaults = withDefaults({}, "event");
  const startDate = parseEventDate(input.startDate, "start date and time");
  const endDate = parseEventDate(input.endDate, "end date and time");
  if (!startDate) throw validationError("Start date and time is required.");
  if (endDate && endDate <= startDate) {
    throw validationError("End date must be after start date.");
  }

  try {
    const event = await db.orm.events.create({
      id: newId(),
      title: input.title,
      slug: await resolveSlug(input.title),
      category: input.category,
      summary: input.summary ?? null,
      description: input.description,
      startDate,
      endDate,
      venue: input.venue ?? null,
      fee: input.fee != null ? Number(input.fee) : null,
      currency: input.currency ?? defaults.currency,
      capacity: input.capacity != null ? Number(input.capacity) : null,
      registrationUrl: input.registrationUrl ?? null,
      bannerImageUrl: null,
      bannerPublicId: null,
      status: input.status ?? defaults.status,
      publishedAt: input.status === "PUBLISHED" ? new Date() : null,
      deletedAt: null,
    });

    await appendAuditLog({
      userId: String(user.id),
      action: "CREATE",
      entity: "Event",
      entityId: event.id,
      summary: `Created event "${event.title}".`,
    });

    return eventToEntry(event);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "createEventData" });
    throw databaseError();
  }
}

export async function updateEventData({ id, ...input }) {
  const user = await requireEditor();
  if (!EVENT_CATEGORY_VALUES.has(input.category)) {
    throw validationError("Invalid event category.");
  }

  let event;
  try {
    event = await findEventRecord(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateEventData.find" });
    throw databaseError();
  }

  if (!event) throw notFound();
  if (event.status === "ARCHIVED") throw conflict("Cannot edit an archived event.");
  if (event.deletedAt) throw conflict("Cannot edit a deleted event.");

  const startDate = parseEventDate(input.startDate, "start date and time");
  const endDate = parseEventDate(input.endDate, "end date and time");
  if (!startDate) throw validationError("Start date and time is required.");
  if (endDate && endDate <= startDate) {
    throw validationError("End date must be after start date.");
  }

  const statusChangedToPublished =
    input.status === "PUBLISHED" && event.status !== "PUBLISHED";
  const data = {
    title: input.title,
    category: input.category,
    summary: input.summary ?? null,
    description: input.description,
    startDate,
    endDate,
    venue: input.venue ?? null,
    fee: input.fee != null ? Number(input.fee) : null,
    currency: input.currency ?? event.currency,
    capacity: input.capacity != null ? Number(input.capacity) : null,
    registrationUrl: input.registrationUrl ?? null,
    status: input.status,
    publishedAt:
      input.status === "PUBLISHED"
        ? event.publishedAt ?? new Date()
        : null,
  };

  if (statusChangedToPublished) data.publishedAt = new Date();

  try {
    await db.orm.events.where({ id }).update(data);
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "Event",
      entityId: id,
      summary: `Updated event "${input.title}".`,
    });
    const updated = await findEventRecord(id);
    return eventToEntry(updated);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateEventData" });
    throw databaseError();
  }
}

export async function updateEventBannerData({ id, bannerImageUrl, bannerPublicId }) {
  const user = await requireEditor();
  const event = await findEventRecord(id);
  if (!event) throw notFound();
  if (event.status === "ARCHIVED") throw conflict("Cannot edit an archived event.");
  if (event.deletedAt) throw conflict("Cannot edit a deleted event.");

  try {
    await db.orm.events.where({ id }).update({
      bannerImageUrl,
      bannerPublicId,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "Event",
      entityId: id,
      summary: `Replaced banner for event "${event.title}".`,
    });
    return eventToEntry(event);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateEventBannerData" });
    throw databaseError();
  }
}

export async function archiveEventData({ id }) {
  const user = await requireAdmin();
  const event = await findEventRecord(id);
  if (!event) throw notFound();
  if (event.deletedAt) throw conflict("Cannot archive a deleted event.");
  if (event.status === "ARCHIVED") throw conflict("Event is already archived.");

  try {
    await db.orm.events
      .where({ id })
      .update({ status: "ARCHIVED" });
    await appendAuditLog({
      userId: String(user.id),
      action: "ARCHIVE",
      entity: "Event",
      entityId: id,
      summary: `Archived event "${event.title}".`,
    });
    return eventToEntry({ ...event, status: "ARCHIVED" });
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "archiveEventData" });
    throw databaseError();
  }
}

export async function unpublishEventData({ id }) {
  const user = await requireEditor();
  const event = await findEventRecord(id);
  if (!event) throw notFound();
  if (event.deletedAt) throw conflict("Cannot unpublish a deleted event.");
  if (event.status !== "PUBLISHED") {
    throw conflict("Only published events can be unpublished.");
  }

  try {
    await db.orm.events.where({ id }).update({
      status: "DRAFT",
      publishedAt: null,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "UNPUBLISH",
      entity: "Event",
      entityId: id,
      summary: `Unpublished event "${event.title}".`,
    });
    return eventToEntry({ ...event, status: "DRAFT", publishedAt: null });
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "unpublishEventData" });
    throw databaseError();
  }
}

export async function softDeleteEventData({ id }) {
  const user = await requireAdmin();
  const event = await findEventRecord(id);
  if (!event) throw notFound();
  if (event.deletedAt) throw conflict("Event is already deleted.");

  try {
    const deletedAt = new Date();
    await db.orm.events
      .where({ id })
      .update({ deletedAt });
    await appendAuditLog({
      userId: String(user.id),
      action: "DELETE",
      entity: "Event",
      entityId: id,
      summary: `Moved event "${event.title}" to recently deleted.`,
    });
    return eventToEntry({ ...event, deletedAt });
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "softDeleteEventData" });
    throw databaseError();
  }
}

export function isEventStatus(value) {
  return EVENT_STATUSES.includes(value);
}
