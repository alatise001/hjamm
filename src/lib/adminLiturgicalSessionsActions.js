'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { Temporal } from 'temporal-polyfill';

import { requireUser } from '@/lib/auth';
import { isObjectIdString } from '@/lib/defaults';
import {
  createScheduleEntryData,
  parseDaysOfWeek,
  toggleScheduleEntryActiveData,
  updateScheduleEntryData,
} from '@/lib/data/admin/schedule';
import { publicError } from '@/lib/errors';
import {
  SCHEDULE_TIME_ZONE,
  SCHEDULE_TIME_ZONES,
} from '@/lib/date';

const YOUTUBE_PATTERN =
  /^https:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/i;
const SCHEDULE_TIME_ZONE_VALUES = SCHEDULE_TIME_ZONES.map(({ value }) => value);

function todayInTimeZone(timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(new Date())
      .map(({ type, value }) => [type, value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

const schema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(180),
  description: z.string().trim().max(2000).optional(),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Enter a valid time.'),
  timezone: z.enum(SCHEDULE_TIME_ZONE_VALUES),
  daysOfWeek: z.string().optional(),
  onDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid date.')
    .optional(),
  youtubeUrl: z
    .string()
    .trim()
    .url('Enter a valid URL.')
    .regex(YOUTUBE_PATTERN, 'Enter a valid YouTube livestream link.')
    .optional()
    .or(z.literal('')),
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
}).superRefine((value, context) => {
  const daysOfWeek = parseDaysOfWeek(value.daysOfWeek);
  if (value.onDate && daysOfWeek.length > 0) {
    context.addIssue({
      code: 'custom',
      path: ['daysOfWeek'],
      message: 'Choose either a date or recurring days.',
    });
  }
  if (!value.onDate && daysOfWeek.length === 0) {
    context.addIssue({
      code: 'custom',
      path: ['onDate'],
      message: 'Choose a date or at least one recurring day.',
    });
  }
  if (value.onDate && value.onDate < todayInTimeZone(value.timezone)) {
    context.addIssue({
      code: 'custom',
      path: ['onDate'],
      message: 'Choose a future date for this live session.',
    });
  }
  if (value.onDate && value.time && value.onDate === todayInTimeZone(value.timezone)) {
    const start = Temporal.PlainDate.from(value.onDate).toZonedDateTime({
      timeZone: value.timezone,
      plainTime: Temporal.PlainTime.from(value.time),
    });
    if (start.epochMilliseconds <= Date.now()) {
      context.addIssue({
        code: 'custom',
        path: ['time'],
        message: 'Choose a time that has not passed in this timezone.',
      });
    }
  }
});

function values(formData) {
  return {
    title: formData.get('title'),
    description: formData.get('description') || undefined,
    time: formData.get('time'),
    timezone: formData.get('timezone') || SCHEDULE_TIME_ZONE,
    daysOfWeek: formData.get('daysOfWeek') || '',
    onDate: formData.get('onDate') || undefined,
    youtubeUrl: formData.get('youtubeUrl') || '',
    isActive: formData.get('isActive') !== 'false',
    sortOrder: formData.get('sortOrder') || 0,
  };
}

async function save(formData, id) {
  await requireUser();
  const parsed = schema.safeParse(values(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Invalid session details.',
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [
          issue.path.join('.'),
          issue.message,
        ]),
      ),
    };
  }
  const data = {
    ...parsed.data,
    youtubeUrl: parsed.data.youtubeUrl || undefined,
    daysOfWeek: parsed.data.daysOfWeek,
  };
  const entry = id
    ? await updateScheduleEntryData({ id, ...data })
    : await createScheduleEntryData(data);
  revalidatePath('/admin/schedule');
  revalidatePath('/');
  revalidatePath('/live-prayer');
  return { ok: true, message: 'Session saved.', entry };
}

export async function createScheduleEntry(previousState, formData) {
  void previousState;
  try {
    return await save(formData);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function updateScheduleEntry(previousState, formData) {
  void previousState;
  const id = formData.get('scheduleEntryId');
  if (!isObjectIdString(id)) {
    return { ok: false, message: 'Invalid session id.', fieldErrors: {} };
  }
  try {
    return await save(formData, id);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function toggleScheduleEntryActive(scheduleEntryId, isActive) {
  try {
    await requireUser();
    const entry = await toggleScheduleEntryActiveData({
      id: scheduleEntryId,
      isActive,
    });
    revalidatePath('/admin/schedule');
    revalidatePath('/');
    return { ok: true, entry };
  } catch (error) {
    return publicError(error);
  }
}
