'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { assertAdminSession } from '@/lib/auth';
import { db } from '@/prisma/db';
import { routes } from '@/routes';

const YOUTUBE_REGEX =
  /^(https?\:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|embed\/|live\/|v\/)|youtu\.be\/)[\w-]{11}(\S*)?$/;

const scheduleEntrySchema = z.object({
  title: z.string().trim().min(1, 'Enter a session title.'),
  description: z.string().trim().default(''),
  time: z.string().trim().min(1, 'Select a start time.'),
  timezone: z.string().trim().min(1, 'Select a timezone.'),
  daysOfWeek: z.string().default(''),
  onDate: z
    .string()
    .trim()
    .min(1, 'Select a date for the session.')
    .refine((val) => {
      const selected = new Date(val + 'T00:00:00');
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return selected >= today;
    }, 'Choose a future date for this live session.'),
  youtubeUrl: z
    .string()
    .trim()
    .default('')
    .refine(
      (val) => !val || YOUTUBE_REGEX.test(val),
      'Enter a YouTube video or livestream link.',
    ),
  isActive: z.boolean(),
});

function errorState(message, fieldErrors = {}) {
  return { ok: false, message, fieldErrors };
}

function parseForm(formData) {
  const raw = {
    title: formData.get('title'),
    description: formData.get('description'),
    time: formData.get('time'),
    timezone: formData.get('timezone'),
    daysOfWeek: formData.get('daysOfWeek'),
    onDate: formData.get('onDate') || undefined,
    youtubeUrl: formData.get('youtubeUrl'),
    isActive: formData.get('isActive') === 'true',
  };

  const parsed = scheduleEntrySchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors = {};

    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }

    return { data: null, fieldErrors };
  }

  return { data: parsed.data, fieldErrors: {} };
}

async function nextSortOrder() {
  const entries = await db.orm.schedule_entries.where({}).orderBy({ sortOrder: -1 }).first();

  return entries ? entries.sortOrder + 1 : 1;
}

export async function createScheduleEntry(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const { data, fieldErrors } = parseForm(formData);

  if (!data) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  try {
    const sortOrder = await nextSortOrder();
    const daysOfWeek = data.daysOfWeek ? data.daysOfWeek.split(',').map(Number).filter(Boolean) : [];
    const onDate = data.onDate ? new Date(data.onDate) : undefined;

    await db.orm.schedule_entries.create({
      id: (await import('mongodb')).ObjectId().toHexString(),
      title: data.title,
      description: data.description || null,
      time: data.time,
      timezone: data.timezone,
      daysOfWeek,
      onDate,
      youtubeUrl: data.youtubeUrl || null,
      isActive: data.isActive,
      sortOrder,
    });
  } catch (error) {
    console.error('Unable to create schedule entry', error);
    return errorState(
      error instanceof Error ? error.message : 'The session could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminLiturgicalSessions);
  redirect(`${routes.adminLiturgicalSessions}?created=${data.isActive ? 'published' : 'draft'}&name=${encodeURIComponent(data.title)}`);
}

export async function updateScheduleEntry(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const scheduleEntryId = String(formData.get('scheduleEntryId') ?? '');

  if (!scheduleEntryId) {
    return errorState('The session could not be found.');
  }

  const { data, fieldErrors } = parseForm(formData);

  if (!data) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  let existing;

  try {
    existing = await db.orm.schedule_entries.where({ id: scheduleEntryId }).first();
  } catch {
    return errorState('The session could not be found.');
  }

  if (!existing) {
    return errorState('The session could not be found.');
  }

  try {
    const daysOfWeek = data.daysOfWeek ? data.daysOfWeek.split(',').map(Number).filter(Boolean) : [];
    const onDate = data.onDate ? new Date(data.onDate) : undefined;

    await db.orm.schedule_entries.where({ id: scheduleEntryId }).update({
      title: data.title,
      description: data.description || null,
      time: data.time,
      timezone: data.timezone,
      daysOfWeek,
      onDate,
      youtubeUrl: data.youtubeUrl || null,
      isActive: data.isActive,
      sortOrder: existing.sortOrder,
    });
  } catch (error) {
    console.error('Unable to update schedule entry', error);
    return errorState(
      error instanceof Error ? error.message : 'The session could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminLiturgicalSessions);
  redirect(
    `${routes.adminLiturgicalSessions}?updated=${data.isActive ? 'published' : 'draft'}&name=${encodeURIComponent(data.title)}`,
  );
}

export async function toggleScheduleEntryActive(scheduleEntryId, isActive) {
  await assertAdminSession();

  try {
    await db.orm.schedule_entries.where({ id: scheduleEntryId }).update({ isActive: Boolean(isActive) });
    revalidatePath(routes.adminLiturgicalSessions);
  } catch (error) {
    console.error('Unable to update schedule entry availability', error);
    return { ok: false, message: 'Could not update availability. Please try again.' };
  }

  return { ok: true };
}
