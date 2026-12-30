'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { isObjectIdString } from '@/lib/defaults';
import { requireUser } from '@/lib/auth';
import {
  createMinistryData,
  getAdminMinistry,
  softDeleteMinistryData,
  updateMinistryData,
} from '@/lib/data/admin/ministries';
import {
  destroyContentImage,
  resolveContentImage,
} from '@/lib/adminContentImageActions';
import { publicError } from '@/lib/errors';

const OPTIONAL_TEXT = z.string().trim().max(500).optional().nullable();
const httpUrl = z
  .string()
  .trim()
  .max(500, 'Meeting link is too long.')
  .refine((value) => {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Enter valid http(s) meeting links.');

const ministrySchema = z.object({
  name: z.string().trim().min(1, 'Ministry name is required.').max(160),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required.')
    .max(4000),
  coordinatorName: OPTIONAL_TEXT,
  meetingSchedule: OPTIONAL_TEXT,
  meetingLinks: z
    .array(httpUrl)
    .max(20, 'Add at most 20 meeting links.')
    .default([]),
  contactPhone: z.string().trim().max(80).optional().nullable(),
  contactEmail: z
    .string()
    .trim()
    .email('Enter a valid contact email.')
    .optional()
    .nullable(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  status: z.enum(['DRAFT', 'PUBLISHED']),
});

function readMinistryForm(formData) {
  const optional = (name) => formData.get(name) || undefined;
  const meetingLinks = formData
    .getAll('meetingLinks')
    .map((value) => (typeof value === 'string' ? value.trim() : ''))
    .filter(Boolean);
  return {
    name: formData.get('name'),
    description: formData.get('description'),
    coordinatorName: optional('coordinatorName'),
    meetingSchedule: optional('meetingSchedule'),
    meetingLinks,
    contactPhone: optional('contactPhone'),
    contactEmail: optional('contactEmail'),
    sortOrder: optional('displayOrder') ?? 0,
    status: formData.get('status') || 'DRAFT',
  };
}

function fieldErrors(error) {
  return Object.fromEntries(
    error.issues.map((issue) => [issue.path[0] || issue.path.join('.'), issue.message]),
  );
}

function revalidateMinistries(ministry) {
  revalidatePath('/admin/ministries');
  revalidatePath('/ministries');
  revalidatePath('/');
  if (ministry?.slug) revalidatePath(`/ministries/${ministry.slug}`);
}

async function saveMinistry(formData, id) {
  await requireUser();
  const parsed = ministrySchema.safeParse(readMinistryForm(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Invalid ministry details.',
      fieldErrors: fieldErrors(parsed.error),
    };
  }

  const coordinatorImagePublicId = String(
    formData.get('coordinatorImagePublicId') || '',
  ).trim();
  const removeCoordinatorImage =
    formData.get('removeCoordinatorImage') === '1';
  const existing = id ? await getAdminMinistry(id) : null;

  let coordinatorImageUpdate = {};
  if (coordinatorImagePublicId) {
    coordinatorImageUpdate = {
      coordinatorImageUrl: await resolveContentImage({
        kind: 'ministry-leaders',
        publicId: coordinatorImagePublicId,
      }),
      coordinatorImagePublicId,
    };
  } else if (removeCoordinatorImage) {
    coordinatorImageUpdate = {
      coordinatorImageUrl: null,
      coordinatorImagePublicId: null,
    };
  }

  const data = {
    name: parsed.data.name,
    description: parsed.data.description,
    coordinatorName: parsed.data.coordinatorName,
    meetingSchedule: parsed.data.meetingSchedule,
    meetingLinks: parsed.data.meetingLinks,
    contactPhone: parsed.data.contactPhone,
    contactEmail: parsed.data.contactEmail,
    sortOrder: parsed.data.sortOrder,
    isVisible: parsed.data.status === 'PUBLISHED',
    ...coordinatorImageUpdate,
  };

  const ministry = id
    ? await updateMinistryData({ id, ...data })
    : await createMinistryData(data);

  if (
    existing?.coordinatorImagePublicId &&
    (removeCoordinatorImage ||
      (coordinatorImagePublicId &&
        existing.coordinatorImagePublicId !== coordinatorImagePublicId))
  ) {
    await destroyContentImage({
      kind: 'ministry-leaders',
      publicId: existing.coordinatorImagePublicId,
    });
  }

  revalidateMinistries(ministry);
  return {
    ok: true,
    message: id ? 'Ministry updated.' : 'Ministry created.',
    ministryId: ministry.id,
  };
}

export async function createMinistry(previousState, formData) {
  void previousState;
  try {
    return await saveMinistry(formData);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function updateMinistry(previousState, formData) {
  void previousState;
  const id = formData.get('ministryId');
  if (!isObjectIdString(id)) {
    return {
      ok: false,
      message: 'Ministry id is required.',
      fieldErrors: {},
    };
  }
  try {
    return await saveMinistry(formData, id);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function deleteMinistry(ministryId) {
  try {
    await requireUser();
    if (!isObjectIdString(ministryId)) {
      return { ok: false, message: 'Ministry id is required.' };
    }
    await softDeleteMinistryData(ministryId);
    revalidateMinistries();
    revalidatePath('/admin/deleted');
    return { ok: true, message: 'Ministry moved to recently deleted.' };
  } catch (error) {
    return publicError(error);
  }
}
