'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

import { assertAdminSession } from '@/lib/auth';
import { approveSubmittedPhoto, rejectSubmittedPhoto } from '@/lib/adminGallery';

export async function approvePhoto(formData) {
  await assertAdminSession();

  const id = formData.get('id');
  const collectionId = formData.get('collectionId');
  const caption = formData.get('caption');

  if (!collectionId) {
    return { error: 'Collection is required' };
  }

  await approveSubmittedPhoto(id, { collectionId, caption });
  revalidatePath('/admin/gallery');
  revalidatePath('/admin/submissions');

  redirect(`/admin/gallery/submissions/${id}/review/success?action=approved`);
}

export async function rejectPhoto(formData) {
  await assertAdminSession();

  const id = formData.get('id');

  await rejectSubmittedPhoto(id);
  revalidatePath('/admin/gallery');
  revalidatePath('/admin/submissions');

  redirect(`/admin/gallery/submissions/${id}/review/success?action=rejected`);
}
