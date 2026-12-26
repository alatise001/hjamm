import "server-only";

import { cache } from "react";

import { db } from "@/prisma/db";
import { EVENT_CATEGORIES } from "@/lib/eventConstants";
import {
  databaseError,
  logServerError,
  validationError,
} from "@/lib/errors";

const EVENT_CATEGORY_VALUES = new Set(EVENT_CATEGORIES.map(({ value }) => value));

function isPublishedNotDeleted(event) {
  return event.status === "PUBLISHED" && !event.deletedAt;
}

function toPublicEvent(event) {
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
}

export const getPublicEvents = cache(async function getPublicEvents({
  page = 1,
  limit = 12,
  search = "",
  category = "ALL",
} = {}) {
  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(Math.max(1, Number(limit) || 12), 100);
  const query = typeof search === "string" ? search.trim().toLowerCase() : "";
  const selectedCategory =
    category === "ALL" || EVENT_CATEGORY_VALUES.has(category) ? category : "ALL";

  try {
    const records = await db.orm.events.where({}).all();
    const now = new Date();
    const filtered = records
      .filter(isPublishedNotDeleted)
      .filter((event) => {
        const endOrStart = event.endDate
          ? new Date(event.endDate)
          : new Date(event.startDate);
        return endOrStart >= now;
      })
      .filter(
        (event) =>
          selectedCategory === "ALL" || event.category === selectedCategory,
      )
      .filter((event) => !query || event.title.toLowerCase().includes(query))
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(pageNumber, pageCount);
    const entries = filtered
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map(toPublicEvent);

    return {
      entries,
      total,
      page: currentPage,
      limit: pageSize,
      pageCount,
      search: typeof search === "string" ? search.trim() : "",
      category: selectedCategory,
    };
  } catch (error) {
    logServerError(error, { action: "getPublicEvents" });
    throw databaseError();
  }
});

export const getPublicEvent = cache(async function getPublicEvent(slug) {
  if (typeof slug !== "string" || !slug) throw validationError("Invalid slug.");
  try {
    const event = await db.orm.events.where({ slug }).first();
    return event && isPublishedNotDeleted(event) ? toPublicEvent(event) : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getPublicEvent" });
    throw databaseError();
  }
});

export const getHomeEventCards = cache(async function getHomeEventCards({
  count = 3,
} = {}) {
  try {
    const limit = Math.min(Math.max(1, Number(count) || 3), 12);
    const now = new Date();
    const records = await db.orm.events.where({}).all();
    const published = records.filter(isPublishedNotDeleted);
    const upcoming = published
      .filter((event) => {
        const endOrStart = event.endDate
          ? new Date(event.endDate)
          : new Date(event.startDate);
        return endOrStart >= now;
      })
      .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    const fallback = published
      .filter((event) => !upcoming.includes(event))
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate));

    return [...upcoming, ...fallback]
      .slice(0, limit)
      .map(toPublicEvent);
  } catch (error) {
    logServerError(error, { action: "getHomeEventCards" });
    throw databaseError();
  }
});
