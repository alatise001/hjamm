'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { assertAdminSession } from '@/lib/auth';
import { db } from '@/prisma/db';
import { routes } from '@/routes';

const prayerLineSchema = z.object({
  name: z.string().trim().min(1, 'Enter a prayer line name.'),
  frequency: z.string().refine((val) => ['DAILY', 'WEEKLY', 'MONTHLY'].includes(val), {
    message: 'Enter when the prayer line meets.',
  }),
  dialNumber: z
    .string()
    .trim()
    .min(1, 'Enter the dial-in number.')
    .regex(
      /^\+?[\d\s\-\(\)]+$/,
      'Enter a valid number with country code, e.g. +234 800 000 0104.',
    ),
  accessCode: z.string().trim().default(''),
  isActive: z.boolean(),
});

function errorState(message, fieldErrors = {}) {
  return { ok: false, message, fieldErrors };
}

function parseForm(formData) {
  const raw = {
    name: formData.get('name'),
    frequency: formData.get('frequency'),
    dialNumber: formData.get('dialNumber'),
    accessCode: formData.get('accessCode'),
    isActive: formData.get('isActive') === 'true',
  };

  const parsed = prayerLineSchema.safeParse(raw);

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
  const lines = await db.orm.prayer_lines.where({}).orderBy({ sortOrder: -1 }).first();

  return lines ? lines.sortOrder + 1 : 1;
}

export async function createPrayerLine(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const { data, fieldErrors } = parseForm(formData);

  if (!data) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  try {
    const sortOrder = await nextSortOrder();

    await db.orm.prayer_lines.create({
      id: (await import('mongodb')).ObjectId().toHexString(),
      name: data.name,
      frequency: data.frequency,
      scheduleNote: null,
      dialNumber: data.dialNumber,
      accessCode: data.accessCode,
      isActive: data.isActive,
      sortOrder,
    });
  } catch (error) {
    console.error('Unable to create prayer line', error);
    return errorState(
      error instanceof Error ? error.message : 'The prayer line could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminPrayerLines);
  redirect(`${routes.adminPrayerLines}?created=${data.isActive ? 'active' : 'inactive'}&name=${encodeURIComponent(data.name)}`);
}

export async function updatePrayerLine(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const prayerLineId = String(formData.get('prayerLineId') ?? '');

  if (!prayerLineId) {
    return errorState('The prayer line could not be found.');
  }

  const { data, fieldErrors } = parseForm(formData);

  if (!data) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  let existing;

  try {
    existing = await db.orm.prayer_lines.where({ id: prayerLineId }).first();
  } catch {
    return errorState('The prayer line could not be found.');
  }

  if (!existing) {
    return errorState('The prayer line could not be found.');
  }

  try {
    await db.orm.prayer_lines.where({ id: prayerLineId }).update({
      name: data.name,
      frequency: data.frequency,
      scheduleNote: existing.scheduleNote ?? null,
      dialNumber: data.dialNumber,
      accessCode: data.accessCode,
      isActive: data.isActive,
      sortOrder: existing.sortOrder,
    });
  } catch (error) {
    console.error('Unable to update prayer line', error);
    return errorState(
      error instanceof Error ? error.message : 'The prayer line could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminPrayerLines);
  redirect(
    `${routes.adminPrayerLines}?updated=${data.isActive ? 'active' : 'inactive'}&name=${encodeURIComponent(data.name)}`,
  );
}

export async function togglePrayerLineActive(prayerLineId, isActive) {
  await assertAdminSession();

  try {
    await db.orm.prayer_lines.where({ id: prayerLineId }).update({ isActive: Boolean(isActive) });
    revalidatePath(routes.adminPrayerLines);
  } catch (error) {
    console.error('Unable to update prayer line availability', error);
    return { ok: false, message: 'Could not update availability. Please try again.' };
  }

  return { ok: true };
}