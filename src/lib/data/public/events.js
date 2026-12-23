import "server-only";

import { db } from "@/prisma/db";
import { validationError } from "@/lib/errors";
import { databaseError, logServerError } from "@/lib/errors";

function isPublishedNotDeleted(event) {
  return event.status === "PUBLISHED" && !event.deletedAt;
}

export async function getPublicEvents({ page = 1, limit = 20 } = {}) {
  try {
    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(Math.max(1, Number(limit) || 20), 100);

    const all = await db.orm.events.where({}).all();
    const filtered = all
      .filter(isPublishedNotDeleted)
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(pageNumber, pageCount);

    const entries = filtered
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map((e) => ({
        id: String(e.id),
        slug: e.slug,
        title: e.title,
        summary: e.summary,
        startDate: e.startDate,
        endDate: e.endDate,
        venue: e.venue,
        category: e.category,
        bannerImageUrl: e.bannerImageUrl,
      }));

    return { entries, total, page: currentPage, limit: pageSize, pageCount };
  } catch (error) {
    logServerError(error, { action: "getPublicEvents" });
    throw databaseError();
  }
}

export async function getPublicEvent(slug) {
  if (typeof slug !== "string" || !slug) throw validationError("Invalid slug.");
  try {
    const event = await db.orm.events.where({ slug }).first();
    if (!event || !isPublishedNotDeleted(event)) return null;
    return {
      id: String(event.id),
      slug: event.slug,
      title: event.title,
      summary: event.summary,
      description: event.description,
      startDate: event.startDate,
      endDate: event.endDate,
      venue: event.venue,
      fee: event.fee,
      currency: event.currency,
      capacity: event.capacity,
      registrationUrl: event.registrationUrl,
      bannerImageUrl: event.bannerImageUrl,
      category: event.category,
    };
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getPublicEvent" });
    throw databaseError();
  }
}

export async function getHomeEventCards({ count = 3 } = {}) {
  try {
    const now = new Date();
    const all = await db.orm.events.where({}).all();
    const upcoming = all
      .filter(isPublishedNotDeleted)
      .filter((e) => {
        const endOrStart = e.endDate ? new Date(e.endDate) : new Date(e.startDate);
        return endOrStart >= now;
      })
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate))
      .slice(0, count);

    return upcoming.map((e) => ({
      id: String(e.id),
      slug: e.slug,
      title: e.title,
      summary: e.summary,
      startDate: e.startDate,
      endDate: e.endDate,
      venue: e.venue,
      category: e.category,
      bannerImageUrl: e.bannerImageUrl,
    }));
  } catch (error) {
    logServerError(error, { action: "getHomeEventCards" });
    throw databaseError();
  }
}
