import "server-only";

import { cache } from "react";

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
import {
  MEETING_PLATFORM_VALUES,
  meetingPlatformMeta,
} from "@/lib/prayerLineConstants";

const FREQUENCIES = ["DAILY", "WEEKLY", "MONTHLY"];

export function frequencyLabel(value) {
  return {
    DAILY: "Daily",
    WEEKLY: "Weekly",
    MONTHLY: "Monthly",
  }[value] ?? value;
}

export function frequencyDisplay(line) {
  return line.scheduleNote || frequencyLabel(line.frequency);
}

function dto(line) {
  return {
    ...line,
    id: String(line.id),
    frequencyLabel: frequencyLabel(line.frequency),
    frequencyDisplay: frequencyDisplay(line),
  };
}

async function requireEditor() {
  const user = await requireRole("EDITOR", "ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

export async function getAdminPrayerLines({
  search = "",
  availability = "all",
  page = 1,
  limit = 10,
} = {}) {
  await requireEditor();
  const query = String(search ?? "").trim().toLowerCase();
  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(Math.max(1, Number(limit) || 10), 100);

  try {
    const records = await db.orm.prayer_lines.where({}).all();
    const filtered = records
      .filter(
        (line) =>
          availability === "all" ||
          line.isActive === (availability === "active"),
      )
      .filter(
        (line) =>
          !query ||
          line.name.toLowerCase().includes(query) ||
          frequencyLabel(line.frequency).toLowerCase().includes(query) ||
          (line.scheduleNote ?? "").toLowerCase().includes(query) ||
          (line.dialNumber ?? "").toLowerCase().includes(query) ||
          (line.accessCode ?? "").toLowerCase().includes(query) ||
          (line.meetingUrl ?? "").toLowerCase().includes(query) ||
          (line.meetingPlatform
            ? meetingPlatformMeta(line.meetingPlatform).label.toLowerCase().includes(query)
            : false),
      )
      .sort(
        (left, right) =>
          left.sortOrder - right.sortOrder ||
          left.name.localeCompare(right.name),
      );
    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(pageNumber, pageCount);
    return {
      lines: filtered
        .slice((currentPage - 1) * pageSize, currentPage * pageSize)
        .map(dto),
      total,
      pageCount,
      currentPage,
    };
  } catch (error) {
    logServerError(error, { action: "getAdminPrayerLines" });
    throw databaseError();
  }
}

export const getAdminPrayerLine = cache(async function getAdminPrayerLine(id) {
  await requireEditor();
  if (!isObjectIdString(id)) throw validationError("Invalid prayer line id.");
  try {
    const line = await db.orm.prayer_lines.where({ id }).first();
    return line ? dto(line) : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminPrayerLine" });
    throw databaseError();
  }
});

export async function getAdminPrayerLinesCount() {
  await requireEditor();
  try {
    return (await db.orm.prayer_lines.where({}).all()).length;
  } catch (error) {
    logServerError(error, { action: "getAdminPrayerLinesCount" });
    throw databaseError();
  }
}

export async function createPrayerLineData(input) {
  const user = await requireEditor();
  if (!FREQUENCIES.includes(input.frequency)) {
    throw validationError("Invalid prayer frequency.");
  }
  if (
    input.meetingPlatform &&
    !MEETING_PLATFORM_VALUES.includes(input.meetingPlatform)
  ) {
    throw validationError("Invalid meeting platform.");
  }
  const defaults = withDefaults({}, "prayerLine");
  try {
    const line = await db.orm.prayer_lines.create({
      id: newId(),
      name: input.name,
      frequency: input.frequency,
      scheduleNote: input.scheduleNote ?? null,
      dialNumber: input.dialNumber ?? null,
      accessCode: input.accessCode ?? null,
      meetingPlatform: input.meetingPlatform ?? null,
      meetingUrl: input.meetingUrl ?? null,
      isActive: input.isActive ?? defaults.isActive,
      sortOrder: input.sortOrder ?? defaults.sortOrder,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "CREATE",
      entity: "PrayerLine",
      entityId: line.id,
      summary: `Created prayer line "${line.name}".`,
    });
    return dto(line);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "createPrayerLineData" });
    throw databaseError();
  }
}

export async function updatePrayerLineData({ id, ...input }) {
  const user = await requireEditor();
  if (!isObjectIdString(id)) throw validationError("Invalid prayer line id.");
  if (!FREQUENCIES.includes(input.frequency)) {
    throw validationError("Invalid prayer frequency.");
  }
  if (
    input.meetingPlatform &&
    !MEETING_PLATFORM_VALUES.includes(input.meetingPlatform)
  ) {
    throw validationError("Invalid meeting platform.");
  }
  const line = await db.orm.prayer_lines.where({ id }).first();
  if (!line) throw notFound();
  try {
    await db.orm.prayer_lines.where({ id }).update({
      name: input.name,
      frequency: input.frequency,
      scheduleNote: input.scheduleNote ?? null,
      dialNumber: input.dialNumber ?? null,
      accessCode: input.accessCode ?? null,
      meetingPlatform: input.meetingPlatform ?? null,
      meetingUrl: input.meetingUrl ?? null,
      isActive: input.isActive,
      sortOrder: input.sortOrder,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "PrayerLine",
      entityId: id,
      summary: `Updated prayer line "${input.name}".`,
    });
    return getAdminPrayerLine(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updatePrayerLineData" });
    throw databaseError();
  }
}

export async function togglePrayerLineActiveData({ id, isActive }) {
  const user = await requireEditor();
  if (!isObjectIdString(id)) throw validationError("Invalid prayer line id.");
  const line = await db.orm.prayer_lines.where({ id }).first();
  if (!line) throw notFound();
  try {
    await db.orm.prayer_lines.where({ id }).update({ isActive });
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "PrayerLine",
      entityId: id,
      summary: `${isActive ? "Activated" : "Deactivated"} prayer line "${line.name}".`,
    });
    return { ...dto(line), isActive };
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "togglePrayerLineActiveData" });
    throw databaseError();
  }
}
