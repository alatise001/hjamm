import "server-only";

import { cache } from "react";
import { Temporal } from "temporal-polyfill";

import { db } from "@/prisma/db";
import { databaseError, logServerError } from "@/lib/errors";
import { SCHEDULE_TIME_ZONE } from "@/lib/date";

function dtoPrayerLine(line) {
  return {
    id: String(line.id),
    name: line.name,
    frequency: line.frequency,
    scheduleNote: line.scheduleNote,
    dialNumber: line.dialNumber ?? null,
    accessCode: line.accessCode ?? null,
    meetingPlatform: line.meetingPlatform ?? null,
    meetingUrl: line.meetingUrl ?? null,
    sortOrder: line.sortOrder,
  };
}

function startOnDate(entry, date) {
  const time = Temporal.PlainTime.from(entry.time);
  return date.toZonedDateTime({
    timeZone: entry.timezone,
    plainTime: time,
  });
}

function occurrenceFor(entry, selectedDate) {
  if (entry.onDate) {
    const date = Temporal.Instant.from(entry.onDate.toISOString())
      .toZonedDateTimeISO(entry.timezone)
      .toPlainDate();
    if (selectedDate && !date.equals(selectedDate)) return null;
    const start = startOnDate(entry, date);
    if (selectedDate) return start;
    return start.epochMilliseconds >= Date.now() - 60 * 60 * 1000
      ? start
      : null;
  }

  const zonedDate = selectedDate
    ? selectedDate.toZonedDateTime({
        timeZone: entry.timezone,
        plainTime: Temporal.PlainTime.from("00:00"),
      })
    : Temporal.Now.zonedDateTimeISO(entry.timezone);
  if (selectedDate) {
    const date = selectedDate;
    if (!entry.daysOfWeek.includes(date.dayOfWeek % 7)) return null;
    return startOnDate(entry, date);
  }

  const fromDate = zonedDate;
  for (let offset = 0; offset < 8; offset += 1) {
    const date = fromDate.toPlainDate().add({ days: offset });
    if (!entry.daysOfWeek.includes(date.dayOfWeek % 7)) continue;
    const start = startOnDate(entry, date);
    if (start.epochMilliseconds >= zonedDate.epochMilliseconds) return start;
  }
  return null;
}

export const getPublicPrayerLines = cache(async function getPublicPrayerLines() {
  try {
    const records = await db.orm.prayer_lines.where({}).all();
    return records
      .filter((line) => line.isActive)
      .sort(
        (left, right) =>
          left.sortOrder - right.sortOrder || left.name.localeCompare(right.name),
      )
      .map(dtoPrayerLine);
  } catch (error) {
    logServerError(error, { action: "getPublicPrayerLines" });
    throw databaseError();
  }
});

export const getPublicScheduleEntries = cache(
  async function getPublicScheduleEntries({ count = 3, selectedDate } = {}) {
    try {
      const records = await db.orm.schedule_entries.where({}).all();
      const limit = Math.min(Math.max(1, Number(count) || 3), 12);
      const hasSelectedDate =
        selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate);
      const date =
        hasSelectedDate
          ? Temporal.PlainDate.from(selectedDate)
          : Temporal.Now.plainDateISO(SCHEDULE_TIME_ZONE);

      return records
        .filter((entry) => entry.isActive)
        .map((entry) => ({
          entry,
          start: occurrenceFor(
            entry,
            hasSelectedDate ? date : null,
          ),
        }))
        .filter(({ start }) => Boolean(start))
        .sort(
          (left, right) =>
            left.entry.sortOrder - right.entry.sortOrder ||
            left.start.epochMilliseconds - right.start.epochMilliseconds,
        )
        .slice(0, limit)
        .map(({ entry, start }) => ({
          id: String(entry.id),
          title: entry.title,
          description: entry.description,
          time: entry.time,
          timezone: entry.timezone,
          youtubeUrl: entry.youtubeUrl,
          startDate: new Date(start.epochMilliseconds),
          endDate: new Date(start.epochMilliseconds + 60 * 60 * 1000),
          isLive:
            start.epochMilliseconds <= Date.now() &&
            start.epochMilliseconds >= Date.now() - 60 * 60 * 1000,
          daysOfWeek: entry.daysOfWeek,
          onDate: entry.onDate,
        }));
    } catch (error) {
      logServerError(error, { action: "getPublicScheduleEntries" });
      throw databaseError();
    }
  },
);
