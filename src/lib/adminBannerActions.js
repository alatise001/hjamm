'use server';

import { revalidatePath } from 'next/cache';
import { createHash } from 'node:crypto';
import { db } from '@/prisma/db';
import { requireUser } from '@/lib/auth';
import { isObjectIdString } from '@/lib/defaults';
import { getCloudinaryEnv } from '@/lib/env';
import { appendAuditLog } from '@/lib/data/admin/audit';
import { databaseError, logServerError, notFound, conflict, publicError, validationError } from '@/lib/errors';

const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const FOLDER = 'hjamm/events';

function cloudinaryAuth() {
  const env = getCloudinaryEnv();
  return Buffer.from(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`).toString('base64');
}

function signParams(params) {
  const env = getCloudinaryEnv();
  const keys = Object.keys(params).sort();
  const stringToSign = keys.map((key) => `${key}=${params[key]}`).join('&') + env.CLOUDINARY_API_SECRET;
  return createHash('sha1').update(stringToSign).digest('hex');
}

export async function issueBannerSignature({ eventId }) {
  if (!isObjectIdString(eventId)) throw validationError('Invalid event id.');
  const user = await requireUser();
  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = { folder: FOLDER, timestamp };
  const signature = signParams(paramsToSign);
  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    signature,
    folder: FOLDER,
    resourceType: 'image',
    eventId,
    userId: user.id,
  };
}

async function fetchCloudinaryAsset(publicId) {
  const env = getCloudinaryEnv();
  const auth = cloudinaryAuth();
  const url = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/upload/${encodeURIComponent(publicId)}`;
  const response = await fetch(url, { headers: { Authorization: `Basic ${auth}` } });
  if (!response.ok) return null;
  return response.json();
}

async function destroyCloudinaryAsset(publicId) {
  const env = getCloudinaryEnv();
  const auth = cloudinaryAuth();
  const url = `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/destroy`;
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = { public_id: publicId, timestamp };
  const signature = signParams(paramsToSign);
  await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ public_id: publicId, timestamp, signature, api_key: env.CLOUDINARY_API_KEY }),
  });
}

export async function updateEventBanner(previousState, formData) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return publicError({ ok: false, message: 'You must be signed in.', code: 'UNAUTHORIZED' });
  }

  const eventId = formData.get('eventId');
  const publicId = formData.get('publicId');
  const secureUrl = formData.get('secureUrl');

  if (!isObjectIdString(eventId)) {
    return publicError({ ok: false, message: 'Invalid event id.', code: 'VALIDATION_ERROR' });
  }
  if (typeof publicId !== 'string' || !publicId.startsWith(`${FOLDER}/`)) {
    return publicError({ ok: false, message: 'Invalid banner asset.', code: 'VALIDATION_ERROR' });
  }
  if (typeof secureUrl !== 'string' || !secureUrl) {
    return publicError({ ok: false, message: 'Invalid banner URL.', code: 'VALIDATION_ERROR' });
  }

  let event;
  try {
    event = await db.orm.events.where({ id: eventId }).first();
  } catch (error) {
    logServerError(error, { action: 'updateEventBanner' });
    return publicError({ ok: false, message: 'Something went wrong.', code: 'DATABASE_ERROR' });
  }
  if (!event) return publicError({ ok: false, message: 'Event not found.', code: 'NOT_FOUND' });

  const asset = await fetchCloudinaryAsset(publicId);
  if (!asset) {
    return publicError({ ok: false, message: 'Banner asset not found on Cloudinary.', code: 'NOT_FOUND' });
  }

  const format = (asset.format || '').toLowerCase();
  if (!ALLOWED_FORMATS.includes(format)) {
    try { await destroyCloudinaryAsset(publicId); } catch {}
    return publicError({ ok: false, message: 'Unsupported image format.', code: 'VALIDATION_ERROR' });
  }
  if ((asset.bytes || 0) > MAX_SIZE_BYTES) {
    try { await destroyCloudinaryAsset(publicId); } catch {}
    return publicError({ ok: false, message: 'Image exceeds 5 MB.', code: 'VALIDATION_ERROR' });
  }

  try {
    await db.orm.events.where({ id: eventId }).update({
      data: {
        bannerImageUrl: secureUrl,
        bannerPublicId: publicId,
        updatedAt: new Date(),
      },
    });
    if (event.bannerPublicId && event.bannerPublicId !== publicId) {
      try { await destroyCloudinaryAsset(event.bannerPublicId); } catch {}
    }
    await appendAuditLog({
      userId: user.id,
      action: 'UPDATE',
      entity: 'Event',
      entityId: eventId,
      summary: `Replaced banner for event "${event.title}".`,
    });
  } catch (error) {
    logServerError(error, { action: 'updateEventBanner' });
    return publicError({ ok: false, message: 'Something went wrong.', code: 'DATABASE_ERROR' });
  }

  revalidatePath('/admin/events');
  revalidatePath('/events');
  revalidatePath('/');
  revalidatePath(`/admin/events/${eventId}`);
  if (event.slug) revalidatePath(`/events/${event.slug}`);
  return { ok: true, message: 'Banner saved.', eventId };
}
