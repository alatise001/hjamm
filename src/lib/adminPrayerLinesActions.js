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
import {
  isValidHttpUrl,
  MEETING_PLATFORM_VALUES,
} from '@/lib/prayerLineConstants';

const optionalTrimmed = (value) => {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return trimmed || null;
};

const schema = z
  .object({
    name: z.string().trim().min(1, 'Prayer line name is required.').max(160),
    frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
    scheduleNote: z
      .string()
      .trim()
      .min(1, 'Enter when the prayer line meets.')
      .max(500),
    dialNumber: z
      .string()
      .trim()
      .max(40, 'Dial-in number must be 40 characters or less.')
      .optional()
      .transform(optionalTrimmed),
    accessCode: z
      .string()
      .trim()
      .max(30, 'Access code must be 30 characters or less.')
      .optional()
      .transform(optionalTrimmed),
    meetingPlatform: z
      .string()
      .trim()
      .optional()
      .transform((value) =>
        value && value !== 'NONE' ? value : null,
      ),
    meetingUrl: z
      .string()
      .trim()
      .max(2048, 'Meeting link must be 2048 characters or less.')
      .optional()
      .transform(optionalTrimmed),
    isActive: z.boolean(),
    sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  })
  .superRefine((data, ctx) => {
    if (data.dialNumber && data.dialNumber.length < 7) {
      ctx.addIssue({
        code: 'custom',
        path: ['dialNumber'],
        message: 'Enter a valid dial-in number.',
      });
    }

    if (
      data.meetingPlatform &&
      !MEETING_PLATFORM_VALUES.includes(data.meetingPlatform)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['meetingPlatform'],
        message: 'Select a valid online meeting service.',
      });
    }

    if (data.meetingUrl && !isValidHttpUrl(data.meetingUrl)) {
      ctx.addIssue({
        code: 'custom',
        path: ['meetingUrl'],
        message: 'Enter a valid link starting with http:// or https://.',
      });
    }

    if (data.meetingUrl && !data.meetingPlatform) {
      ctx.addIssue({
        code: 'custom',
        path: ['meetingPlatform'],
        message: 'Select the online meeting service for this link.',
      });
    }

    if (data.meetingPlatform && !data.meetingUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['meetingUrl'],
        message: 'Enter the meeting link for the selected service.',
      });
    }

    if (!data.dialNumber && !data.meetingUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['dialNumber'],
        message: 'Provide a dial-in number or a meeting link.',
      });
    }
  });

function formValues(formData) {
  return {
    name: formData.get('name'),
    frequency: formData.get('frequency'),
    scheduleNote: formData.get('scheduleNote') || undefined,
    dialNumber: formData.get('dialNumber') || '',
    accessCode: formData.get('accessCode') || '',
    meetingPlatform: formData.get('meetingPlatform') || '',
    meetingUrl: formData.get('meetingUrl') || '',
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
