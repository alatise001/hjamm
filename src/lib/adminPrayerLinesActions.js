'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { isObjectIdString } from '@/lib/defaults';
import {
  createPrayerLineData,
  togglePrayerLineActiveData,
  updatePrayerLineData,
} from '@/lib/data/admin/prayerLines';
import { publicError } from '@/lib/errors';

const schema = z.object({
  name: z.string().trim().min(1, 'Prayer line name is required.').max(160),
  frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
  scheduleNote: z
    .string()
    .trim()
    .min(1, 'Enter when the prayer line meets.')
    .max(500),
  dialNumber: z.string().trim().min(7, 'Enter a valid dial-in number.').max(40),
  accessCode: z.string().trim().max(30).optional(),
  isActive: z.boolean(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
});

function formValues(formData) {
  return {
    name: formData.get('name'),
    frequency: formData.get('frequency'),
    scheduleNote: formData.get('scheduleNote') || undefined,
    dialNumber: formData.get('dialNumber'),
    accessCode: formData.get('accessCode') || '',
    isActive: formData.get('isActive') === 'true',
    sortOrder: formData.get('sortOrder') || 0,
  };
}

function fields(error) {
  return Object.fromEntries(
    error.issues.map((issue) => [issue.path.join('.'), issue.message]),
  );
}

async function save(formData, id) {
  await requireUser();
  const parsed = schema.safeParse(formValues(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Invalid prayer line.',
      fieldErrors: fields(parsed.error),
    };
  }
  const line = id
    ? await updatePrayerLineData({ id, ...parsed.data })
    : await createPrayerLineData(parsed.data);
  revalidatePath('/admin/prayer-lines');
  revalidatePath('/live-prayer');
  return { ok: true, message: 'Prayer line saved.', line };
}

export async function createPrayerLine(previousState, formData) {
  void previousState;
  try {
    return await save(formData);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function updatePrayerLine(previousState, formData) {
  void previousState;
  const id = formData.get('prayerLineId');
  if (!isObjectIdString(id)) {
    return { ok: false, message: 'Invalid prayer line id.', fieldErrors: {} };
  }
  try {
    return await save(formData, id);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function togglePrayerLineActive(prayerLineId, isActive) {
  try {
    await requireUser();
    const line = await togglePrayerLineActiveData({
      id: prayerLineId,
      isActive,
    });
    revalidatePath('/admin/prayer-lines');
    revalidatePath('/live-prayer');
    return { ok: true, line };
  } catch (error) {
    return publicError(error);
  }
}
