import "server-only";

import { cache } from "react";
import { Temporal } from "temporal-polyfill";

import { db } from "@/prisma/db";
import { requireRole } from "@/lib/auth";
import { isObjectIdString, newId, withDefaults } from "@/lib/defaults";
import { appendAuditLog } from "@/lib/data/admin/audit";
import {
  databaseError,
  forbidden,
  logServerError,
  notFound,
  validationError,
} from "@/lib/errors";
import { SCHEDULE_TIME_ZONES } from "@/lib/date";

const ALLOWED_TIMEZONES = new Set(
  SCHEDULE_TIME_ZONES.map(({ value }) => value),
);

function recurrenceLabel(entry) {
  if (entry.onDate) {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: entry.timezone,
    }).format(new Date(entry.onDate));
  }
  if (entry.daysOfWeek.length === 7) return "Daily";
  if (entry.daysOfWeek.length === 0) return "One-time";
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return entry.daysOfWeek.map((day) => labels[day]).join(", ");
}

function dto(entry) {
  return {
    ...entry,
    id: String(entry.id),
    recurrence: recurrenceLabel(entry),
  };
}

async function requireEditor() {
  const user = await requireRole("EDITOR", "ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

export async function getAdminScheduleEntries({
  search = "",
  tab = "all",
  status = "all",
  timezone = "all",
  page = 1,
  limit = 10,
} = {}) {
  await requireEditor();
  const query = String(search ?? "").trim().toLowerCase();
  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(Math.max(1, Number(limit) || 10), 100);

  try {
    const records = await db.orm.schedule_entries.where({}).all();
    const filtered = records
      .filter(
        (entry) =>
          tab === "all" ||
          (tab === "one-time" && Boolean(entry.onDate)) ||
          (tab === "recurring" && !entry.onDate),
      )
      .filter(
        (entry) =>
          status === "all" ||
          entry.isActive === (status === "published"),
      )
      .filter(
        (entry) =>
          timezone === "all" ||
          !timezone ||
          entry.timezone === timezone,
      )
      .filter(
        (entry) =>
          !query ||
          entry.title.toLowerCase().includes(query) ||
          (entry.description ?? "").toLowerCase().includes(query),
      )
      .sort(
        (left, right) =>
          left.sortOrder - right.sortOrder ||
          left.title.localeCompare(right.title),
      );
    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(pageNumber, pageCount);
    return {
      entries: filtered
        .slice((currentPage - 1) * pageSize, currentPage * pageSize)
        .map(dto),
      total,
      pageCount,
      currentPage,
    };
  } catch (error) {
    logServerError(error, { action: "getAdminScheduleEntries" });
    throw databaseError();
  }
}

export const getAdminScheduleEntry = cache(
  async function getAdminScheduleEntry(id) {
    await requireEditor();
    if (!isObjectIdString(id)) {
      throw validationError("Invalid schedule entry id.");
    }
    try {
      const entry = await db.orm.schedule_entries.where({ id }).first();
      return entry ? dto(entry) : null;
    } catch (error) {
      if (error.name === "AppError") throw error;
      logServerError(error, { action: "getAdminScheduleEntry" });
      throw databaseError();
    }
  },
);

export async function getAdminScheduleEntriesCount() {
  await requireEditor();
  try {
    return (await db.orm.schedule_entries.where({}).all()).length;
  } catch (error) {
    logServerError(error, { action: "getAdminScheduleEntriesCount" });
    throw databaseError();
  }
}

export function parseDaysOfWeek(value) {
  if (!value) return [];
  const days = value
    .split(",")
    .map(Number)
    .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6);
  return [...new Set(days)].sort();
}

function scheduleInput(input) {
  if (!/^\d{2}:\d{2}$/.test(input.time ?? "")) {
    throw validationError("Enter a valid session time.");
  }
  if (!ALLOWED_TIMEZONES.has(input.timezone)) {
    throw validationError("Choose a supported timezone.");
  }
  const daysOfWeek = parseDaysOfWeek(input.daysOfWeek);
  const onDate = input.onDate
    ? new Date(
        Temporal.PlainDate.from(input.onDate)
          .toZonedDateTime({
            timeZone: input.timezone,
            plainTime: Temporal.PlainTime.from("00:00"),
          })
          .epochMilliseconds,
      )
    : null;
  if ((!onDate && daysOfWeek.length === 0) || (onDate && daysOfWeek.length > 0)) {
    throw validationError("Choose either a date or recurring days.");
  }
  return { ...input, daysOfWeek, onDate };
}

export async function createScheduleEntryData(input) {
  const user = await requireEditor();
  const data = scheduleInput(input);
  const defaults = withDefaults({}, "scheduleEntry");
  try {
    const entry = await db.orm.schedule_entries.create({
      id: newId(),
      title: data.title,
      description: data.description ?? null,
      time: data.time,
      timezone: data.timezone,
      daysOfWeek: data.daysOfWeek,
      onDate: data.onDate,
      youtubeUrl: data.youtubeUrl ?? null,
      isActive: data.isActive ?? defaults.isActive,
      sortOrder: data.sortOrder ?? defaults.sortOrder,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "CREATE",
      entity: "ScheduleEntry",
      entityId: entry.id,
      summary: `Created schedule entry "${entry.title}".`,
    });
    return dto(entry);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "createScheduleEntryData" });
    throw databaseError();
  }
}

export async function updateScheduleEntryData({ id, ...input }) {
  const user = await requireEditor();
  if (!isObjectIdString(id)) throw validationError("Invalid schedule entry id.");
  const entry = await db.orm.schedule_entries.where({ id }).first();
  if (!entry) throw notFound();
  const data = scheduleInput(input);
  try {
    await db.orm.schedule_entries.where({ id }).update({
      title: data.title,
      description: data.description ?? null,
      time: data.time,
      timezone: data.timezone,
      daysOfWeek: data.daysOfWeek,
      onDate: data.onDate,
      youtubeUrl: data.youtubeUrl ?? null,
      isActive: data.isActive,
      sortOrder: data.sortOrder,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "ScheduleEntry",
      entityId: id,
      summary: `Updated schedule entry "${data.title}".`,
    });
    return getAdminScheduleEntry(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateScheduleEntryData" });
    throw databaseError();
  }
}

export async function toggleScheduleEntryActiveData({ id, isActive }) {
  const user = await requireEditor();
  if (!isObjectIdString(id)) throw validationError("Invalid schedule entry id.");
  const entry = await db.orm.schedule_entries.where({ id }).first();
  if (!entry) throw notFound();
  try {
    await db.orm.schedule_entries.where({ id }).update({ isActive });
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "ScheduleEntry",
      entityId: id,
      summary: `${isActive ? "Published" : "Unpublished"} schedule entry "${entry.title}".`,
    });
    return { ...dto(entry), isActive };
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "toggleScheduleEntryActiveData" });
    throw databaseError();
  }
}

export function frequencyLabel(frequency) {
  return frequency === "one-time" ? "One-time" : "Recurring";
}
