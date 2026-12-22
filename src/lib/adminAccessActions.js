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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function inviteUser(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const name = readString(formData, 'name');
  const email = readString(formData, 'email');
  const role = readString(formData, 'role') || 'EDITOR';

  const fieldErrors = {};

  if (!name) fieldErrors.name = 'Enter a full name.';
  if (!email) fieldErrors.email = 'Enter a work email.';
  else if (!EMAIL_REGEX.test(email)) fieldErrors.email = 'Enter a valid email address.';
  if (role !== 'ADMIN' && role !== 'EDITOR') fieldErrors.role = 'Select a role.';

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  try {
    const existing = await db.orm.users.where({ email }).first();

    if (existing) {
      return errorState(
        'A user with this email already exists.',
        { email: 'A user with this email already exists.' },
      );
    }

    await db.orm.users.create({
      id: new ObjectId().toHexString(),
      email,
      username: email.split('@')[0],
      name,
      passwordHash: '',
      role,
      isActive: false,
    });
  } catch (error) {
    console.error('Unable to invite user', error);
    return errorState(
      error instanceof Error
        ? error.message
        : 'The invitation could not be sent. Please try again.',
    );
  }

  revalidatePath(routes.adminAccess);
  redirect(
    `${routes.adminInviteUser}?invited=true&email=${encodeURIComponent(email)}`,
  );
}

export async function updateDashboardUser(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const userId = readString(formData, 'userId');
  const name = readString(formData, 'name');
  const email = readString(formData, 'email');
  const role = readString(formData, 'role') || 'EDITOR';
  const isActive = readString(formData, 'isActive') === 'true';

  const fieldErrors = {};

  if (!name) fieldErrors.name = 'Enter a full name.';
  if (!email) fieldErrors.email = 'Enter a work email.';
  else if (!EMAIL_REGEX.test(email)) fieldErrors.email = 'Enter a valid email address.';
  if (role !== 'ADMIN' && role !== 'EDITOR') fieldErrors.role = 'Select a role.';

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  try {
    const existing = await db.orm.users.where({ email }).first();

    if (existing && existing.id !== userId) {
      return errorState(
        'A user with this email already exists.',
        { email: 'A user with this email already exists.' },
      );
    }

    await db.orm.users.where({ id: userId }).update({
      name,
      email,
      role,
      isActive,
    });
  } catch (error) {
    console.error('Unable to update dashboard user', error);
    return errorState(
      error instanceof Error
        ? error.message
        : 'The user could not be updated. Please try again.',
    );
  }

  revalidatePath(routes.adminAccess);
  revalidatePath(routes.adminManageDashboardUser(userId));
  redirect(routes.adminAccess);
}
