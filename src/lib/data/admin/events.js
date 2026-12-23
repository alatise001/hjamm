import "server-only";

import { db } from "@/prisma/db";
import { newId, isObjectIdString, generateSlug, slugSuffix, DEFAULTS, withDefaults } from "@/lib/defaults";
import { databaseError, logServerError, notFound, conflict, validationError } from "@/lib/errors";
import { appendAuditLog } from "@/lib/data/admin/audit";

function eventToEntry(e) {
  return { ...e, id: String(e.id) };
}

export async function getAdminEvents({ status, search, page, limit } = {}) {
  try {
    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(Math.max(1, Number(limit) || 20), 100);

    const all = await db.orm.events.where({}).all();
    let filtered = all.filter((e) => !e.deletedAt);
    if (status && ["PUBLISHED", "DRAFT", "ARCHIVED"].includes(status)) {
      filtered = filtered.filter((e) => e.status === status);
    }
    if (typeof search === "string" && search.trim()) {
      const needle = search.trim().toLowerCase();
      filtered = filtered.filter((e) => e.title.toLowerCase().includes(needle));
    }
    filtered.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(pageNumber, pageCount);

    const entries = filtered
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map(eventToEntry);

    return { entries, total, page: currentPage, limit: pageSize, pageCount };
  } catch (error) {
    logServerError(error, { action: "getAdminEvents" });
    throw databaseError();
  }
}

export async function getAdminEvent(id) {
  if (!isObjectIdString(id)) throw validationError("Invalid event id.");
  try {
    const event = await db.orm.events.where({ id }).first();
    if (!event) return null;
    return eventToEntry(event);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminEvent" });
    throw databaseError();
  }
}

export async function getAdminEventBySlug(slug) {
  if (typeof slug !== "string" || !slug) throw validationError("Invalid slug.");
  try {
    const event = await db.orm.events.where({ slug }).first();
    if (!event) return null;
    return eventToEntry(event);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminEventBySlug" });
    throw databaseError();
  }
}

async function resolveSlug(title, excludeId) {
  const base = generateSlug(title);
  if (!base) throw validationError("Unable to generate a slug from the title.");
  let slug = base;
  let index = 1;
  while (true) {
    const where = { slug };
    if (excludeId) where.id = { not: excludeId };
    const existing = await db.orm.events.where(where).first();
    if (!existing) return slug;
    slug = slugSuffix(base, index);
    index += 1;
    if (index > 50) throw conflict("Unable to create a unique slug.");
  }
}

export async function createEventData({ userId, ...input }) {
  if (!isObjectIdString(userId)) throw validationError("Invalid user.");
  const defaults = withDefaults({}, "event");
  const data = {
    title: input.title,
    slug: await resolveSlug(input.title),
    category: input.category,
    summary: input.summary ?? null,
    description: input.description,
    startDate: input.startDate ? new Date(input.startDate) : null,
    endDate: input.endDate ? new Date(input.endDate) : null,
    venue: input.venue ?? null,
    fee: input.fee != null ? Number(input.fee) : null,
    currency: input.currency ?? defaults.currency,
    capacity: input.capacity != null ? Number(input.capacity) : null,
    registrationUrl: input.registrationUrl ?? null,
    bannerImageUrl: input.bannerImageUrl ?? null,
    bannerPublicId: input.bannerPublicId ?? null,
    status: input.status ?? defaults.status,
    publishedAt: input.status === "PUBLISHED" ? new Date() : null,
  };

  if (data.endDate && data.startDate && data.endDate <= data.startDate) {
    throw validationError("End date must be after start date.");
  }

  try {
    const event = await db.orm.events.create({
      id: newId(),
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await appendAuditLog({
      userId,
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

export async function updateEventData({ userId, id, ...input }) {
  if (!isObjectIdString(userId)) throw validationError("Invalid user.");
  if (!isObjectIdString(id)) throw validationError("Invalid event id.");
  const event = await getAdminEvent(id);
  if (!event) throw notFound();
  if (event.status === "ARCHIVED") throw conflict("Cannot edit an archived event.");
  if (event.deletedAt) throw conflict("Cannot edit a deleted event.");

  const data = {};
  if (input.title !== undefined) data.title = input.title;
  if (input.category !== undefined) data.category = input.category;
  if (input.summary !== undefined) data.summary = input.summary ?? null;
  if (input.description !== undefined) data.description = input.description;
  if (input.startDate !== undefined)
    data.startDate = input.startDate ? new Date(input.startDate) : null;
  if (input.endDate !== undefined)
    data.endDate = input.endDate ? new Date(input.endDate) : null;
  if (input.venue !== undefined) data.venue = input.venue ?? null;
  if (input.fee !== undefined) data.fee = input.fee != null ? Number(input.fee) : null;
  if (input.currency !== undefined) data.currency = input.currency;
  if (input.capacity !== undefined)
    data.capacity = input.capacity != null ? Number(input.capacity) : null;
  if (input.registrationUrl !== undefined)
    data.registrationUrl = input.registrationUrl ?? null;
  if (input.bannerImageUrl !== undefined)
    data.bannerImageUrl = input.bannerImageUrl ?? null;
  if (input.bannerPublicId !== undefined)
    data.bannerPublicId = input.bannerPublicId ?? null;
  if (input.status !== undefined) data.status = input.status;
  if (input.publishedAt !== undefined)
    data.publishedAt = input.publishedAt ? new Date(input.publishedAt) : null;

  const startDate = data.startDate ?? event.startDate;
  const endDate = data.endDate ?? event.endDate;
  if (endDate && startDate && endDate <= startDate) {
    throw validationError("End date must be after start date.");
  }

  data.updatedAt = new Date();

  try {
    await db.orm.events.where({ id }).update({ ...data });
    await appendAuditLog({
      userId,
      action: "UPDATE",
      entity: "Event",
      entityId: id,
      summary: `Updated event "${event.title}".`,
    });
    return getAdminEvent(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateEventData" });
    throw databaseError();
  }
}

export async function archiveEventData({ userId, id }) {
  if (!isObjectIdString(userId)) throw validationError("Invalid user.");
  if (!isObjectIdString(id)) throw validationError("Invalid event id.");
  const event = await getAdminEvent(id);
  if (!event) throw notFound();
  if (event.status === "ARCHIVED") throw conflict("Event is already archived.");
  try {
    await db.orm.events.where({ id }).update({ status: "ARCHIVED", updatedAt: new Date() });
    await appendAuditLog({
      userId,
      action: "ARCHIVE",
      entity: "Event",
      entityId: id,
      summary: `Archived event "${event.title}".`,
    });
    return getAdminEvent(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "archiveEventData" });
    throw databaseError();
  }
}

export async function unpublishEventData({ userId, id }) {
  if (!isObjectIdString(userId)) throw validationError("Invalid user.");
  if (!isObjectIdString(id)) throw validationError("Invalid event id.");
  const event = await getAdminEvent(id);
  if (!event) throw notFound();
  if (event.status !== "PUBLISHED") throw conflict("Only published events can be unpublished.");
  try {
    await db.orm.events.where({ id }).update({ status: "DRAFT", publishedAt: null, updatedAt: new Date() });
    await appendAuditLog({
      userId,
      action: "UNPUBLISH",
      entity: "Event",
      entityId: id,
      summary: `Unpublished event "${event.title}".`,
    });
    return getAdminEvent(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "unpublishEventData" });
    throw databaseError();
  }
}

export async function softDeleteEventData({ userId, id }) {
  if (!isObjectIdString(userId)) throw validationError("Invalid user.");
  if (!isObjectIdString(id)) throw validationError("Invalid event id.");
  const event = await getAdminEvent(id);
  if (!event) throw notFound();
  if (event.deletedAt) throw conflict("Event is already deleted.");
  try {
    await db.orm.events.where({ id }).update({ deletedAt: new Date(), updatedAt: new Date() });
    await appendAuditLog({
      userId,
      action: "DELETE",
      entity: "Event",
      entityId: id,
      summary: `Moved event "${event.title}" to recently deleted.`,
    });
    return getAdminEvent(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "softDeleteEventData" });
    throw databaseError();
  }
}
