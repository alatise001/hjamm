'use server';

import { createHash } from 'node:crypto';

import { revalidatePath } from 'next/cache';
import { getAdminEvent, updateEventBannerData } from '@/lib/adminEvents';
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

const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const FOLDER = 'hjamm/events';
let cloudinaryConfigurationPromise;
let cloudinaryConfigurationCheckedAt = 0;

function cloudinaryAuth() {
  const env = getCloudinaryEnv();
  return Buffer.from(
    `${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`,
  ).toString('base64');
}

function signParams(params) {
  const env = getCloudinaryEnv();
  const stringToSign =
    Object.keys(params)
      .sort()
      .map((key) => `${key}=${params[key]}`)
      .join('&') + env.CLOUDINARY_API_SECRET;
  return createHash('sha1').update(stringToSign).digest('hex');
}

async function fetchCloudinaryAsset(publicId) {
  const env = getCloudinaryEnv();
  const url = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/upload/${encodeURIComponent(publicId)}`;
  const response = await fetch(url, {
    headers: { Authorization: `Basic ${cloudinaryAuth()}` },
    cache: 'no-store',
  });
  if (!response.ok) {
    if (response.status === 404) return null;
    throw databaseError();
  }
  return response.json();
}

async function validateCloudinaryConfiguration() {
  const now = Date.now();
  if (
    cloudinaryConfigurationPromise &&
    now - cloudinaryConfigurationCheckedAt < 5 * 60 * 1000
  ) {
    return cloudinaryConfigurationPromise;
  }

  cloudinaryConfigurationCheckedAt = now;
  cloudinaryConfigurationPromise = (async () => {
    const env = getCloudinaryEnv();
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image?max_results=1`,
      {
        headers: { Authorization: `Basic ${cloudinaryAuth()}` },
        cache: 'no-store',
      },
    );

    if (response.status === 401) {
      throw conflict(
        'Cloudinary configuration is invalid. The cloud name must match the API key and secret.',
      );
    }
    if (!response.ok) {
      throw databaseError();
    }
  })().catch((error) => {
    cloudinaryConfigurationPromise = undefined;
    throw error;
  });

  return cloudinaryConfigurationPromise;
}

async function destroyCloudinaryAsset(publicId) {
  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = { public_id: publicId, timestamp };
  const signature = signParams(paramsToSign);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/destroy`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        public_id: publicId,
        timestamp,
        signature,
        api_key: env.CLOUDINARY_API_KEY,
      }),
    },
  );
  if (!response.ok) throw databaseError();
}

function assertEditableEvent(event) {
  if (!event) throw conflict('Event not found.');
  if (event.deletedAt) throw conflict('Cannot edit a deleted event.');
  if (event.status === 'ARCHIVED') {
    throw conflict('Cannot edit an archived event.');
  }
}

export async function issueBannerSignature({ eventId }) {
  if (!isObjectIdString(eventId)) throw validationError('Invalid event id.');
  await requireUser();

  const event = await getAdminEvent(eventId);
  assertEditableEvent(event);
  await validateCloudinaryConfiguration();

  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = {
    allowed_formats: 'jpg,jpeg,png,webp',
    folder: FOLDER,
    timestamp,
  };

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    signature: signParams(paramsToSign),
    folder: FOLDER,
    allowedFormats: paramsToSign.allowed_formats,
  };
}

export async function updateEventBanner(previousState, formData) {
  void previousState;
  let event;

  try {
    await requireUser();
    const eventId = formData.get('eventId');
    const publicId = formData.get('publicId');

    if (!isObjectIdString(eventId)) {
      throw validationError('Invalid event id.');
    }
    if (
      typeof publicId !== 'string' ||
      !publicId.startsWith(`${FOLDER}/`)
    ) {
      throw validationError('Invalid banner asset.');
    }

    event = await getAdminEvent(eventId);
    assertEditableEvent(event);

    const asset = await fetchCloudinaryAsset(publicId);
    if (!asset) {
      throw validationError('Banner asset not found on Cloudinary.');
    }

    const format = String(asset.format ?? '').toLowerCase();
    if (!ALLOWED_FORMATS.includes(format)) {
      await destroyCloudinaryAsset(publicId);
      throw validationError('Unsupported image format.');
    }
    if (Number(asset.bytes ?? 0) > MAX_SIZE_BYTES) {
      await destroyCloudinaryAsset(publicId);
      throw validationError('Image exceeds 5 MB.');
    }
    if (
      asset.public_id !== publicId ||
      typeof asset.secure_url !== 'string' ||
      !asset.secure_url
    ) {
      throw validationError('Cloudinary returned an invalid banner asset.');
    }

    await updateEventBannerData({
      id: eventId,
      bannerImageUrl: asset.secure_url,
      bannerPublicId: publicId,
    });

    if (event.bannerPublicId && event.bannerPublicId !== publicId) {
      try {
        await destroyCloudinaryAsset(event.bannerPublicId);
      } catch (error) {
        logServerError(error, {
          action: 'destroyPreviousEventBanner',
          eventId,
        });
      }
    }
  } catch (error) {
    logServerError(error, { action: 'updateEventBanner' });
    return publicError(error);
  }

  const eventId = formData.get('eventId');
  revalidatePath('/admin/events');
  revalidatePath(`/admin/events/${eventId}`);
  revalidatePath('/events');
  revalidatePath('/');
  if (event?.slug) revalidatePath(`/events/${event.slug}`);
  return { ok: true, message: 'Banner saved.', eventId };
}
