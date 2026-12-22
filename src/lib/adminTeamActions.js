'use server';

import { ObjectId } from 'mongodb';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { assertAdminSession } from '@/lib/auth';
import { db } from '@/prisma/db';
import { routes } from '@/routes';

function errorState(message, fieldErrors = {}) {
  return {
    ok: false,
    message,
    fieldErrors,
  };
}

function readString(formData, key) {
  return String(formData.get(key) ?? '').trim();
}

async function resolvePhotoUrl(formData, fallback = null) {
  const photoFile = formData.get('photo');

  if (photoFile && typeof photoFile !== 'string' && photoFile.size > 0) {
    const bytes = await photoFile.arrayBuffer();
    return `data:${photoFile.type};base64,${Buffer.from(bytes).toString('base64')}`;
  }

  const photoUrl = readString(formData, 'photoUrl');
  return photoUrl || fallback;
}

export async function createTeamMember(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const name = readString(formData, 'name');
  const title = readString(formData, 'title');
const bio = readString(formData, 'bio');
  const displayOrder = readString(formData, 'displayOrder');
  const status = readString(formData, 'status') || 'DRAFT';

  const fieldErrors = {};

  if (!name) fieldErrors.name = 'Enter a profile name.';
  if (!title) fieldErrors.title = 'Enter a role.';

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  try {
    const sortOrder = displayOrder ? Number(displayOrder) : 0;
    const photoUrl = await resolvePhotoUrl(formData);

    await db.orm.team_members.create({
      id: new ObjectId().toHexString(),
      name,
      title,
      bio: bio || null,
      photoUrl: photoUrl || null,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      isVisible: status === 'PUBLISHED',
      deletedAt: null,
    });
  } catch (error) {
    console.error('Unable to create team member', error);
    return errorState(
      error instanceof Error
        ? error.message
        : 'The profile could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminTeam);
  redirect(
    `${routes.adminTeam}?created=${status.toLowerCase()}&name=${encodeURIComponent(name)}`,
  );
}

export async function updateTeamMember(previousState, { profileId, formData }) {
  void previousState;

  await assertAdminSession();

  const name = readString(formData, 'name');
  const title = readString(formData, 'title');
  const bio = readString(formData, 'bio');
  const displayOrder = readString(formData, 'displayOrder');
  const status = readString(formData, 'status') || 'DRAFT';

  const fieldErrors = {};

  if (!name) fieldErrors.name = 'Enter a profile name.';
  if (!title) fieldErrors.title = 'Enter a role.';

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  let existing;

  try {
    existing = await db.orm.team_members
      .where({ id: profileId, deletedAt: null })
      .first();
  } catch {
    return errorState('The profile could not be found.');
  }

  if (!existing) {
    return errorState('The profile could not be found.');
  }

  try {
    const sortOrder = displayOrder ? Number(displayOrder) : 0;
    const photoUrl = await resolvePhotoUrl(formData, existing.photoUrl);

    await db.orm.team_members.where({ id: profileId }).update({
      name,
      title,
      bio: bio || null,
      photoUrl: photoUrl || null,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      isVisible: status === 'PUBLISHED',
    });
  } catch (error) {
    console.error('Unable to update team member', error);
    return errorState(
      error instanceof Error
        ? error.message
        : 'The profile could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminTeam);
  redirect(
    `${routes.adminTeam}?updated=${status.toLowerCase()}&name=${encodeURIComponent(name)}`,
  );
}

export async function approveTestimonial(formData) {
  await assertAdminSession();

  const id = readString(formData, 'id');
  const next = readString(formData, 'next') || routes.adminTeam;

  if (!id) {
    return;
  }

  try {
    await db.orm.testimonials.where({ id }).update({ status: 'APPROVED' });
  } catch (error) {
    console.error('Unable to approve testimonial', error);
  }

  revalidatePath(routes.adminTeam);
  revalidatePath(routes.adminTestimonials);

  const noticeUrl = new URL(next);
  noticeUrl.searchParams.set('notice', 'approved');
  redirect(noticeUrl.toString());
}

export async function hideTestimonial(formData) {
  await assertAdminSession();

  const id = readString(formData, 'id');
  const next = readString(formData, 'next') || routes.adminTeam;

  if (!id) {
    return;
  }

  try {
    await db.orm.testimonials.where({ id }).update({ status: 'REJECTED' });
  } catch (error) {
    console.error('Unable to hide testimonial', error);
  }

  revalidatePath(routes.adminTeam);
  revalidatePath(routes.adminTestimonials);

  const noticeUrl = new URL(next);
  noticeUrl.searchParams.set('notice', 'hidden');
  redirect(noticeUrl.toString());
}