'use server';

import { ObjectId } from 'mongodb';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { assertAdminSession } from '@/lib/auth';
import { db } from '@/prisma/db';
import { routes } from '@/routes';

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function uniqueSlug(title, currentId) {
  const baseSlug = slugify(title);

  if (!baseSlug) {
    throw new Error('A valid ministry name is required.');
  }

  let slug = baseSlug;
  let suffix = 2;

  let existing = await db.orm.ministries.where({ slug }).first();

  while (existing && String(existing.id) !== currentId) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
    existing = await db.orm.ministries.where({ slug }).first();
  }

  return slug;
}

function errorState(message, fieldErrors = {}) {
  return {
    ok: false,
    message,
    fieldErrors,
  };
}

export async function createMinistry(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const name = String(formData.get('name') ?? '').trim();
  const coordinatorName = String(formData.get('coordinatorName') ?? '').trim();
  const displayOrder = String(formData.get('displayOrder') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const meetingSchedule = String(formData.get('meetingSchedule') ?? '').trim();
  const contactPhone = String(formData.get('contactPhone') ?? '').trim();
  const contactEmail = String(formData.get('contactEmail') ?? '').trim();
  const status = String(formData.get('status') ?? 'DRAFT');

  const fieldErrors = {};

  if (!name) fieldErrors.name = 'Enter a ministry name.';
  if (!description) fieldErrors.description = 'Enter a description.';

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  try {
    const sortOrder = displayOrder ? Number(displayOrder) : null;
    const slug = await uniqueSlug(name);

    await db.orm.ministries.create({
      id: new ObjectId().toHexString(),
      name,
      slug,
      coordinatorName: coordinatorName || null,
      description,
      meetingSchedule: meetingSchedule || null,
      contactPhone: contactPhone || null,
      contactEmail: contactEmail || null,
      sortOrder: sortOrder ?? 0,
      isVisible: status === 'PUBLISHED',
      deletedAt: null,
    });
  } catch (error) {
    console.error('Unable to create ministry', error);
    return errorState(
      error instanceof Error ? error.message : 'The ministry could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminMinistries);
  redirect(
    `${routes.adminMinistries}?created=${status.toLowerCase()}&name=${encodeURIComponent(name)}`,
  );
}

export async function updateMinistry(previousState, { ministryId, formData }) {
  void previousState;

  await assertAdminSession();

  const name = String(formData.get('name') ?? '').trim();
  const coordinatorName = String(formData.get('coordinatorName') ?? '').trim();
  const displayOrder = String(formData.get('displayOrder') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const meetingSchedule = String(formData.get('meetingSchedule') ?? '').trim();
  const contactPhone = String(formData.get('contactPhone') ?? '').trim();
  const contactEmail = String(formData.get('contactEmail') ?? '').trim();
  const status = String(formData.get('status') ?? 'DRAFT');

  const fieldErrors = {};

  if (!name) fieldErrors.name = 'Enter a ministry name.';
  if (!description) fieldErrors.description = 'Enter a description.';

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  let existing;
  try {
    existing = await db.orm.ministries
      .where({ id: ministryId, deletedAt: null })
      .first();
  } catch {
    return errorState('The ministry could not be found.');
  }

  if (!existing) {
    return errorState('The ministry could not be found.');
  }

  try {
    const sortOrder = displayOrder ? Number(displayOrder) : null;
    const slug = await uniqueSlug(name, ministryId);

    await db.orm.ministries.where({ id: ministryId }).update({
      name,
      slug,
      coordinatorName: coordinatorName || null,
      description,
      meetingSchedule: meetingSchedule || null,
      contactPhone: contactPhone || null,
      contactEmail: contactEmail || null,
      sortOrder: sortOrder ?? 0,
      isVisible: status === 'PUBLISHED',
    });
  } catch (error) {
    console.error('Unable to update ministry', error);
    return errorState(
      error instanceof Error ? error.message : 'The ministry could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminMinistries);
  redirect(
    `${routes.adminMinistries}?updated=${status.toLowerCase()}&name=${encodeURIComponent(name)}`,
  );
}
