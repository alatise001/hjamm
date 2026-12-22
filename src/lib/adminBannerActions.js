'use server';

import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';

import { db } from '@/prisma/db';

const allowedBannerTypes = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

export async function updateEventBanner(previousState, formData) {
  void previousState;

  const eventId = String(formData.get('eventId') ?? '');
  const banner = formData.get('banner');

  if (!eventId) {
    return {
      ok: false,
      message: 'The event could not be found.',
    };
  }

  if (!banner || banner.size === 0) {
    return {
      ok: false,
      message: 'Choose an image before saving.',
    };
  }

  const extension = allowedBannerTypes.get(banner.type);

  if (!extension) {
    return {
      ok: false,
      message: 'Banner images must be JPG, PNG or WebP.',
    };
  }

  if (banner.size > 5 * 1024 * 1024) {
    return {
      ok: false,
      message: 'Banner images must be 5 MB or smaller.',
    };
  }

  const event = await db.orm.events
    .where({ id: eventId, deletedAt: null })
    .first();

  if (!event) {
    return {
      ok: false,
      message: 'The event could not be found.',
    };
  }

  const filename = `${randomUUID()}.${extension}`;
  const directory = path.join(process.cwd(), 'public', 'uploads', 'events');
  const filePath = path.join(directory, filename);
  const bannerUrl = `/uploads/events/${filename}`;

  try {
    await mkdir(directory, { recursive: true });
    await writeFile(filePath, Buffer.from(await banner.arrayBuffer()));

    await db.orm.events.where({ id: eventId }).update({
      bannerImageUrl: bannerUrl,
    });

    if (
      event.bannerImageUrl &&
      event.bannerImageUrl.startsWith('/uploads/events/')
    ) {
      await unlink(
        path.join(process.cwd(), 'public', event.bannerImageUrl.slice(1)),
      ).catch(() => undefined);
    }
  } catch (error) {
    await unlink(filePath).catch(() => undefined);
    console.error('Unable to update event banner', error);

    return {
      ok: false,
      message: 'The banner could not be saved. Please try again.',
    };
  }

  redirect(
    `/admin/events/${eventId}?banner=saved&title=${encodeURIComponent(event.title)}`,
  );
}
