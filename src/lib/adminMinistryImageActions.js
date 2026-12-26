'use server';

import { createHash } from 'node:crypto';

import { revalidatePath } from 'next/cache';
import { getAdminMinistry, updateMinistryImageData } from '@/lib/adminMinistries';
import { requireUser } from '@/lib/auth';
import { isObjectIdString } from '@/lib/defaults';
import { getCloudinaryEnv } from '@/lib/env';
import {
  conflict,
  databaseError,
  logServerError,
  publicError,
  validationError,
} from '@/lib/errors';

const FOLDER = 'hjamm/ministries';
const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

function signParams(params) {
  const env = getCloudinaryEnv();
  const value =
    Object.keys(params)
      .sort()
      .map((key) => `${key}=${params[key]}`)
      .join('&') + env.CLOUDINARY_API_SECRET;
  return createHash('sha1').update(value).digest('hex');
}

function authorization() {
  const env = getCloudinaryEnv();
  return `Basic ${Buffer.from(
    `${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`,
  ).toString('base64')}`;
}

async function fetchAsset(publicId) {
  const env = getCloudinaryEnv();
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/upload/${encodeURIComponent(publicId)}`,
    { headers: { Authorization: authorization() }, cache: 'no-store' },
  );
  if (response.status === 404) return null;
  if (!response.ok) throw databaseError();
  return response.json();
}

async function destroyAsset(publicId) {
  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/destroy`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        public_id: publicId,
        timestamp,
        signature: signParams({ public_id: publicId, timestamp }),
        api_key: env.CLOUDINARY_API_KEY,
      }),
    },
  );
  if (!response.ok) throw databaseError();
}

function assertEditable(ministry) {
  if (!ministry) throw conflict('Ministry not found.');
  if (ministry.deletedAt) throw conflict('Cannot edit a deleted ministry.');
}

export async function issueMinistryImageSignature({ ministryId }) {
  await requireUser();
  if (!isObjectIdString(ministryId)) {
    throw validationError('Invalid ministry id.');
  }
  const ministry = await getAdminMinistry(ministryId);
  assertEditable(ministry);

  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = {
    allowed_formats: 'jpg,jpeg,png,webp',
    folder: FOLDER,
    timestamp,
  };
  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    signature: signParams(params),
    folder: FOLDER,
    allowedFormats: params.allowed_formats,
  };
}

export async function updateMinistryImage(previousState, formData) {
  void previousState;
  try {
    await requireUser();
    const ministryId = formData.get('ministryId');
    const publicId = formData.get('publicId');
    if (!isObjectIdString(ministryId)) {
      throw validationError('Invalid ministry id.');
    }
    if (
      typeof publicId !== 'string' ||
      !publicId.startsWith(`${FOLDER}/`)
    ) {
      throw validationError('Invalid ministry image.');
    }

    const ministry = await getAdminMinistry(ministryId);
    assertEditable(ministry);
    const asset = await fetchAsset(publicId);
    if (!asset) throw validationError('Ministry image not found on Cloudinary.');
    const format = String(asset.format ?? '').toLowerCase();
    if (!ALLOWED_FORMATS.includes(format)) {
      await destroyAsset(publicId);
      throw validationError('Unsupported image format.');
    }
    if (Number(asset.bytes ?? 0) > MAX_SIZE_BYTES) {
      await destroyAsset(publicId);
      throw validationError('Image exceeds 5 MB.');
    }
    if (
      asset.public_id !== publicId ||
      typeof asset.secure_url !== 'string' ||
      !asset.secure_url
    ) {
      throw validationError('Cloudinary returned an invalid image.');
    }

    await updateMinistryImageData({
      id: ministryId,
      imageUrl: asset.secure_url,
      imagePublicId: publicId,
    });

    if (ministry.imagePublicId && ministry.imagePublicId !== publicId) {
      try {
        await destroyAsset(ministry.imagePublicId);
      } catch (error) {
        logServerError(error, {
          action: 'destroyPreviousMinistryImage',
          ministryId,
        });
      }
    }

    revalidatePath('/admin/ministries');
    revalidatePath(`/admin/ministries/${ministryId}`);
    revalidatePath('/ministries');
    revalidatePath(`/ministries/${ministry.slug}`);
    revalidatePath('/');
    return { ok: true, message: 'Ministry image saved.' };
  } catch (error) {
    return publicError(error);
  }
}

export async function removeMinistryImage(previousState, formData) {
  void previousState;
  try {
    await requireUser();
    const ministryId = formData.get('ministryId');
    if (!isObjectIdString(ministryId)) {
      throw validationError('Invalid ministry id.');
    }
    const ministry = await getAdminMinistry(ministryId);
    assertEditable(ministry);
    await updateMinistryImageData({
      id: ministryId,
      imageUrl: null,
      imagePublicId: null,
    });
    if (ministry.imagePublicId) {
      try {
        await destroyAsset(ministry.imagePublicId);
      } catch (error) {
        logServerError(error, {
          action: 'destroyRemovedMinistryImage',
          ministryId,
        });
      }
    }
    revalidatePath('/admin/ministries');
    revalidatePath(`/admin/ministries/${ministryId}`);
    revalidatePath('/ministries');
    revalidatePath(`/ministries/${ministry.slug}`);
    revalidatePath('/');
    return { ok: true, message: 'Ministry image removed.' };
  } catch (error) {
    return publicError(error);
  }
}
