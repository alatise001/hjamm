'use server';

import { createHash } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { isObjectIdString } from '@/lib/defaults';
import {
  approveSubmittedPhoto,
  createGalleryCollectionData,
  createGalleryPhotos,
  rejectSubmittedPhoto,
  getAdminCollection,
  softDeleteGalleryPhoto,
  updateGalleryCollection,
  updateGalleryPhoto,
} from '@/lib/data/admin/gallery';
import { getCloudinaryEnv } from '@/lib/env';
import {
  databaseError,
  publicError,
  validationError,
} from '@/lib/errors';
import { sendBestEffortEmail } from '@/lib/transactionalEmail';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
const ADMIN_FOLDER = 'hjamm/gallery';
const collectionSchema = z.object({
  title: z.string().trim().min(1, 'Collection name is required.').max(160),
  description: z.string().trim().max(2000).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean(),
});
const photoSchema = z.object({
  caption: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().min(1).max(9999),
});

function signParams(params) {
  const env = getCloudinaryEnv();
  return createHash('sha1')
    .update(
      Object.keys(params)
        .sort()
        .map((key) => `${key}=${params[key]}`)
        .join('&') + env.CLOUDINARY_API_SECRET,
    )
    .digest('hex');
}

function authHeader() {
  const env = getCloudinaryEnv();
  return `Basic ${Buffer.from(
    `${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`,
  ).toString('base64')}`;
}

async function validateAsset(publicId, expectedFolder) {
  if (!publicId.startsWith(`${expectedFolder}/`)) {
    throw validationError('Invalid gallery image.');
  }
  const env = getCloudinaryEnv();
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/upload/${encodeURIComponent(publicId)}`,
    { headers: { Authorization: authHeader() }, cache: 'no-store' },
  );
  if (response.status === 404) {
    throw validationError('Gallery image not found on Cloudinary.');
  }
  if (!response.ok) throw databaseError();
  const asset = await response.json();
  if (
    asset.public_id !== publicId ||
    !ALLOWED_FORMATS.includes(String(asset.format).toLowerCase()) ||
    Number(asset.bytes) > MAX_IMAGE_BYTES ||
    typeof asset.secure_url !== 'string'
  ) {
    throw validationError('Gallery image is invalid or exceeds 5 MB.');
  }
  return asset.secure_url;
}

function fieldErrors(error) {
  return Object.fromEntries(
    error.issues.map((issue) => [issue.path.join('.'), issue.message]),
  );
}

function revalidateGallery() {
  revalidatePath('/admin/gallery');
  revalidatePath('/gallery');
  revalidatePath('/');
}

export async function issueGallerySignature({ collectionId }) {
  await requireUser();
  if (!isObjectIdString(collectionId)) {
    throw validationError('Invalid collection id.');
  }
  const collection = await getAdminCollection(collectionId);
  if (!collection) throw validationError('Collection not found.');
  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `${ADMIN_FOLDER}/${collectionId}`;
  const params = {
    allowed_formats: ALLOWED_FORMATS.join(','),
    folder,
    timestamp,
  };
  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    signature: signParams(params),
    folder,
    allowedFormats: params.allowed_formats,
  };
}

async function saveCollection(formData, id) {
  await requireUser();
  const parsed = collectionSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description') || undefined,
    sortOrder: formData.get('sortOrder') || 0,
    isPublished: formData.get('status') === 'PUBLISHED',
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Invalid collection details.',
      fieldErrors: fieldErrors(parsed.error),
    };
  }
  const collection = id
    ? await updateGalleryCollection({ id, ...parsed.data })
    : await createGalleryCollectionData(parsed.data);
  revalidateGallery();
  return { ok: true, collectionId: collection.id };
}

export async function createGalleryCollection(previousState, formData) {
  void previousState;
  try {
    return await saveCollection(formData);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function saveGalleryCollection(previousState, formData) {
  void previousState;
  const id = formData.get('collectionId');
  if (!isObjectIdString(id)) {
    return { ok: false, message: 'Invalid collection id.', fieldErrors: {} };
  }
  try {
    return await saveCollection(formData, id);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function saveUploadedGalleryPhotos(previousState, formData) {
  void previousState;
  try {
    await requireUser();
    const collectionId = formData.get('collectionId');
    if (!isObjectIdString(collectionId)) {
      throw validationError('Choose a destination collection.');
    }
    const uploads = JSON.parse(String(formData.get('uploads') || '[]'));
    if (!Array.isArray(uploads) || uploads.length === 0 || uploads.length > 20) {
      throw validationError('Select between 1 and 20 photos.');
    }
    const photos = [];
    for (const upload of uploads.slice(0, 20)) {
      if (
        typeof upload?.publicId !== 'string' ||
        typeof upload?.caption !== 'string'
      ) {
        throw validationError('Invalid gallery upload.');
      }
      photos.push({
        imageUrl: await validateAsset(
          upload.publicId,
          `${ADMIN_FOLDER}/${collectionId}`,
        ),
        caption: upload.caption.trim().slice(0, 500),
      });
    }
    await createGalleryPhotos({ collectionId, photos });
    revalidateGallery();
    return { ok: true, message: `${photos.length} photos uploaded.` };
  } catch (error) {
    return publicError(error);
  }
}

export async function saveGalleryPhoto(previousState, formData) {
  void previousState;
  const id = formData.get('photoId');
  if (!isObjectIdString(id)) {
    return { ok: false, message: 'Invalid photo id.', fieldErrors: {} };
  }
  try {
    await requireUser();
    const parsed = photoSchema.safeParse({
      caption: formData.get('caption') || undefined,
      sortOrder: formData.get('sortOrder'),
    });
    if (!parsed.success) {
      return {
        ok: false,
        message: 'Invalid photo details.',
        fieldErrors: fieldErrors(parsed.error),
      };
    }
    await updateGalleryPhoto({ id, ...parsed.data });
    revalidateGallery();
    return { ok: true, message: 'Photo updated.' };
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function deleteGalleryPhoto(photoId) {
  try {
    await requireUser();
    if (!isObjectIdString(photoId)) {
      throw validationError('Invalid photo id.');
    }
    await softDeleteGalleryPhoto(photoId);
    revalidateGallery();
    revalidatePath('/admin/deleted');
    return { ok: true, message: 'Photo moved to recently deleted.' };
  } catch (error) {
    return publicError(error);
  }
}

export async function approvePhoto(formData) {
  try {
    await requireUser();
    const id = formData.get('id');
    const collectionId = formData.get('collectionId');
    if (!isObjectIdString(id) || !isObjectIdString(collectionId)) {
      throw validationError('Choose a destination collection.');
    }
    const photo = await approveSubmittedPhoto({
      id,
      collectionId,
      caption: String(formData.get('caption') || '').trim().slice(0, 500),
    });
    if (photo.submittedEmail) {
      await sendBestEffortEmail({
        to: photo.submittedEmail,
        subject: 'Your HJAMM gallery photo was approved',
        heading: 'Your photo was approved',
        body: `Thank you for sharing with HJAMM. Your photo has been approved for the public gallery.`,
        label: 'gallery-approval',
      });
    }
    revalidateGallery();
    return { ok: true, action: 'approved' };
  } catch (error) {
    return publicError(error);
  }
}

export async function rejectPhoto(formData) {
  try {
    await requireUser();
    const id = formData.get('id');
    if (!isObjectIdString(id)) throw validationError('Invalid photo id.');
    const photo = await rejectSubmittedPhoto(id);
    if (photo.submittedEmail) {
      await sendBestEffortEmail({
        to: photo.submittedEmail,
        subject: 'Update on your HJAMM gallery photo',
        heading: 'Gallery photo review update',
        body: 'Thank you for your submission. The ministry was unable to approve this photo for the public gallery.',
        label: 'gallery-rejection',
      });
    }
    revalidateGallery();
    return { ok: true, action: 'rejected' };
  } catch (error) {
    return publicError(error);
  }
}
