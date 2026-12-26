'use server';

import { createHash } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import {
  createPublicGallerySubmission,
  rateLimitGallerySubmission,
} from '@/lib/data/public/gallery';
import { getCloudinaryEnv, getCoreEnv } from '@/lib/env';
import {
  databaseError,
  publicError,
  validationError,
} from '@/lib/errors';
import {
  notificationRecipients,
  sendBestEffortEmail,
} from '@/lib/transactionalEmail';

const FOLDER = 'hjamm/gallery-submissions';
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FORMATS = ['jpg', 'jpeg', 'png', 'webp'];
const submissionSchema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address.')
    .max(254)
    .optional()
    .or(z.literal('')),
  caption: z.string().trim().max(500).optional(),
  publicId: z.string().min(1),
  website: z.string().optional(),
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

function authorization() {
  const env = getCloudinaryEnv();
  return `Basic ${Buffer.from(
    `${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`,
  ).toString('base64')}`;
}

export async function issuePublicGallerySignature() {
  await rateLimitGallerySubmission('signature');
  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const params = {
    allowed_formats: ALLOWED_FORMATS.join(','),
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

async function validateAsset(publicId) {
  if (!publicId.startsWith(`${FOLDER}/`)) {
    throw validationError('Invalid submitted photo.');
  }
  const env = getCloudinaryEnv();
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/resources/image/upload/${encodeURIComponent(publicId)}`,
    { headers: { Authorization: authorization() }, cache: 'no-store' },
  );
  if (!response.ok) {
    if (response.status === 404) {
      throw validationError('Submitted photo not found on Cloudinary.');
    }
    throw databaseError();
  }
  const asset = await response.json();
  if (
    asset.public_id !== publicId ||
    !ALLOWED_FORMATS.includes(String(asset.format).toLowerCase()) ||
    Number(asset.bytes) > MAX_IMAGE_BYTES ||
    typeof asset.secure_url !== 'string'
  ) {
    throw validationError('Photo is invalid or exceeds 5 MB.');
  }
  return asset.secure_url;
}

export async function submitGalleryPhoto(previousState, formData) {
  void previousState;
  const parsed = submissionSchema.safeParse({
    name: formData.get('name') || undefined,
    email: formData.get('email') || '',
    caption: formData.get('caption') || undefined,
    publicId: formData.get('publicId'),
    website: formData.get('website') || '',
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Please check your submission details.',
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [
          issue.path.join('.'),
          issue.message,
        ]),
      ),
    };
  }
  if (parsed.data.website) {
    return { ok: true, message: 'Photo submitted for review.' };
  }
  try {
    const imageUrl = await validateAsset(parsed.data.publicId);
    const submission = await createPublicGallerySubmission({
      imageUrl,
      caption: parsed.data.caption,
      submittedBy: parsed.data.name,
      submittedEmail: parsed.data.email,
    });
    const recipients = await notificationRecipients();
    await sendBestEffortEmail({
      to: recipients,
      subject: 'New gallery photo awaiting review',
      heading: 'Gallery photo submitted',
      body: [
        `Submitted by: ${parsed.data.name || 'Anonymous'}`,
        `Email: ${parsed.data.email || 'Not provided'}`,
        `Caption: ${parsed.data.caption || 'No caption supplied'}`,
      ].join('\n'),
      action: {
        label: 'Review gallery submissions',
        url: `${getCoreEnv().APP_URL}/admin/gallery?tab=submitted`,
      },
      label: 'gallery-submission-notification',
    });
    if (parsed.data.email) {
      await sendBestEffortEmail({
        to: parsed.data.email,
        subject: 'Your HJAMM gallery photo is awaiting review',
        heading: 'Photo received',
        body: 'Thank you for sharing your photo. It is now awaiting review by the HJAMM ministry team.',
        label: 'gallery-submission-acknowledgement',
      });
    }
    revalidatePath('/admin/gallery');
    return {
      ok: true,
      message: 'Photo submitted. It will appear after ministry review.',
      fieldErrors: {},
    };
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}
