'use server';

import { createHash } from 'node:crypto';

import { requireUser } from '@/lib/auth';
import { getCloudinaryEnv } from '@/lib/env';
import { databaseError, logServerError, validationError } from '@/lib/errors';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_KINDS = new Set(['books', 'team', 'ministry-leaders']);
const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];

function authorization() {
  const env = getCloudinaryEnv();
  return `Basic ${Buffer.from(
    `${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`,
  ).toString('base64')}`;
}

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

export async function issueContentImageSignature({ kind }) {
  await requireUser();
  if (!ALLOWED_KINDS.has(kind)) {
    throw validationError('Invalid image category.');
  }
  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `hjamm/${kind}`;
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

export async function resolveContentImage({ kind, publicId }) {
  if (!ALLOWED_KINDS.has(kind)) {
    throw validationError('Invalid image category.');
  }
  if (
    typeof publicId !== 'string' ||
    !publicId.startsWith(`hjamm/${kind}/`)
  ) {
    throw validationError('Invalid uploaded image.');
  }
  const env = getCloudinaryEnv();
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/upload/${encodeURIComponent(publicId)}`,
    { headers: { Authorization: authorization() }, cache: 'no-store' },
  );
  if (response.status === 404) throw validationError('Uploaded image not found.');
  if (!response.ok) throw databaseError();
  const asset = await response.json();
  if (
    asset.public_id !== publicId ||
    !ALLOWED_FORMATS.includes(String(asset.format).toLowerCase()) ||
    Number(asset.bytes) > MAX_IMAGE_BYTES ||
    typeof asset.secure_url !== 'string'
  ) {
    throw validationError('Image is invalid or exceeds 5 MB.');
  }
  return asset.secure_url;
}

export async function destroyContentImage({ kind, publicId }) {
  if (
    !ALLOWED_KINDS.has(kind) ||
    typeof publicId !== 'string' ||
    !publicId.startsWith(`hjamm/${kind}/`)
  ) {
    return;
  }
  try {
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
    if (!response.ok) {
      logServerError(databaseError(), { action: 'destroyContentImage', kind });
    }
  } catch (error) {
    logServerError(error, { action: 'destroyContentImage', kind });
  }
}
