'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { assertAdminSession } from '@/lib/auth';
import { db } from '@/prisma/db';
import { routes } from '@/routes';

function errorState(message) {
  return {
    ok: false,
    message,
  };
}

function readString(formData, key) {
  return String(formData.get(key) ?? '').trim();
}

const RESTORE_TARGETS = new Set([
  'events',
  'ministries',
  'gallery_collections',
  'gallery_photos',
  'books',
  'team_members',
  'testimonials',
]);

export async function restoreDeletedItem(formData) {
  await assertAdminSession();

  const id = readString(formData, 'id');
  const collection = readString(formData, 'collection');

  if (!id) return errorState('The item id is required.');
  if (!RESTORE_TARGETS.has(collection)) {
    return errorState('The content type is not valid.');
  }

  try {
    const found = await db.orm[collection].where({ id }).first();

    if (!found || !found.deletedAt) {
      return errorState('This item could not be restored.');
    }

    await db.orm[collection].where({ id }).update({
      deletedAt: null,
    });
  } catch (error) {
    console.error('Unable to restore deleted item', error);
    return errorState(
      error instanceof Error
        ? error.message
        : 'The item could not be restored. Please try again.',
    );
  }

  revalidatePath(routes.adminDeleted);
  revalidatePath(routes.adminRestoreDeleted(id));
  redirect(routes.adminRestoreOutcome(id));
}
