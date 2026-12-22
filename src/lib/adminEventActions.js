'use server';

import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { ObjectId } from 'mongodb';
import { redirect } from 'next/navigation';

import { db } from '@/prisma/db';

const categories = new Set([
  'WORKSHOP',
  'RETREAT',
  'CONVENTION',
  'YOUTH',
  'LITURGICAL',
  'PRAYER',
]);

const allowedBannerTypes = new Map([
  ['image/jpeg', 'jpg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
]);

function slugify(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseWatDate(value) {
  if (!value) return null;
  return new Date(`${value}:00+01:00`);
}

function errorState(message, fieldErrors = {}) {
  return {
    ok: false,
    message,
    fieldErrors,
  };
}

async function saveBanner(file) {
  if (!file || file.size === 0) return null;

  const extension = allowedBannerTypes.get(file.type);

  if (!extension) {
    throw new Error('Banner images must be JPG, PNG or WebP.');
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Banner images must be 5 MB or smaller.');
  }

  const filename = `${randomUUID()}.${extension}`;
  const directory = path.join(process.cwd(), 'public', 'uploads', 'events');
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));

  return {
    filename,
    url: `/uploads/events/${filename}`,
  };
}

async function uniqueSlug(title, currentId) {
  const baseSlug = slugify(title);

  if (!baseSlug) {
    throw new Error('A valid event title is required.');
  }

  let slug = baseSlug;
  let suffix = 2;

  let existing = await db.orm.events.where({ slug }).first();

  while (existing && String(existing.id) !== currentId) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
    existing = await db.orm.events.where({ slug }).first();
  }

  return slug;
}

export async function createEvent(previousState, formData) {
  void previousState;

  const title = String(formData.get('title') ?? '').trim();
  const category = String(formData.get('category') ?? '');
  const venue = String(formData.get('venue') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const startDateValue = String(formData.get('startDate') ?? '');
  const endDateValue = String(formData.get('endDate') ?? '');
  const feeValue = String(formData.get('fee') ?? '0').trim();
  const capacityValue = String(formData.get('capacity') ?? '').trim();
  const registrationUrl = String(formData.get('registrationUrl') ?? '').trim();
  const status = formData.get('status') === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT';
  const banner = formData.get('banner');
  const eventId = String(formData.get('eventId') ?? '');

  const fieldErrors = {};

  if (!title) fieldErrors.title = 'Enter an event title.';
  if (!categories.has(category)) fieldErrors.category = 'Choose a category.';
  if (!venue) fieldErrors.venue = 'Enter a venue.';
  if (!startDateValue) fieldErrors.startDate = 'Choose a start date and time.';
  if (!description) fieldErrors.description = 'Enter an event description.';

  const startDate = parseWatDate(startDateValue);
  const endDate = parseWatDate(endDateValue);

  if (startDateValue && Number.isNaN(startDate?.getTime())) {
    fieldErrors.startDate = 'Enter a valid start date and time.';
  }

  if (endDateValue && Number.isNaN(endDate?.getTime())) {
    fieldErrors.endDate = 'Enter a valid end date and time.';
  } else if (startDate && endDate && endDate <= startDate) {
    fieldErrors.endDate = 'End date must be after the start date.';
  }

  const fee = feeValue ? Number(feeValue) : 0;
  if (!Number.isFinite(fee) || fee < 0) {
    fieldErrors.fee = 'Enter a valid non-negative fee.';
  }

  const capacity = capacityValue ? Number(capacityValue) : null;
  if (
    capacity !== null &&
    (!Number.isInteger(capacity) || capacity <= 0)
  ) {
    fieldErrors.capacity = 'Enter a positive capacity or leave it blank.';
  }

  if (registrationUrl) {
    try {
      const url = new URL(registrationUrl);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
    } catch {
      fieldErrors.registrationUrl = 'Enter a valid http or https URL.';
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  let savedBanner = null;
  let existingEvent = null;

  try {
    if (eventId) {
      existingEvent = await db.orm.events
        .where({ id: eventId, deletedAt: null })
        .first();

      if (!existingEvent) {
        throw new Error('The event could not be found.');
      }
    }

    savedBanner = await saveBanner(banner);
    const slug = await uniqueSlug(title, eventId);
    const eventData = {
      title,
      slug,
      category,
      summary: description.slice(0, 160),
      description,
      startDate,
      endDate,
      venue,
      fee,
      currency: 'NGN',
      capacity,
      registrationUrl: registrationUrl || null,
      bannerImageUrl: savedBanner?.url ?? existingEvent?.bannerImageUrl ?? null,
      status,
      publishedAt:
        status === 'PUBLISHED'
          ? existingEvent?.publishedAt ?? new Date()
          : null,
    };

    if (existingEvent) {
      await db.orm.events.where({ id: eventId }).update(eventData);
    } else {
      await db.orm.events.create({
        id: new ObjectId().toHexString(),
        ...eventData,
        deletedAt: null,
      });
    }

    if (
      existingEvent?.bannerImageUrl &&
      savedBanner &&
      existingEvent.bannerImageUrl !== savedBanner.url
    ) {
      await unlink(
        path.join(
          process.cwd(),
          'public',
          existingEvent.bannerImageUrl.slice(1),
        ),
      ).catch(() => undefined);
    }
  } catch (error) {
    if (savedBanner) {
      await unlink(path.join(process.cwd(), 'public', savedBanner.url.slice(1))).catch(
        () => undefined,
      );
    }

    console.error('Unable to create event', error);
    return errorState(
      error instanceof Error && error.message.includes('Banner')
        ? error.message
        : 'The event could not be saved. Please try again.',
    );
  }

  if (existingEvent?.status === 'PUBLISHED' && status === 'PUBLISHED') {
    redirect(`/admin/events/${eventId}/saved`);
  }

  redirect(
    `/admin/events?${eventId ? 'updated' : 'created'}=${status.toLowerCase()}&title=${encodeURIComponent(title)}`,
  );
}

export async function archiveEvent(eventId) {
  if (!eventId) {
    throw new Error('An event id is required.');
  }

  const event = await db.orm.events
    .where({ id: eventId, deletedAt: null })
    .first();

  if (!event) {
    throw new Error('The event could not be found.');
  }

  await db.orm.events.where({ id: eventId }).update({
    status: 'ARCHIVED',
  });

  redirect(`/admin/events/${eventId}/archive/success`);
}

export async function unpublishEvent(eventId) {
  if (!eventId) {
    throw new Error('An event id is required.');
  }

  const event = await db.orm.events
    .where({ id: eventId, deletedAt: null })
    .first();

  if (!event) {
    throw new Error('The event could not be found.');
  }

  await db.orm.events.where({ id: eventId }).update({
    status: 'DRAFT',
    publishedAt: null,
  });

  redirect(`/admin/events?updated=draft&title=${encodeURIComponent(event.title)}`);
}

export async function moveEventToDeleted(eventId) {
  if (!eventId) {
    throw new Error('An event id is required.');
  }

  const event = await db.orm.events
    .where({ id: eventId, deletedAt: null })
    .first();

  if (!event) {
    throw new Error('The event could not be found.');
  }

  await db.orm.events.where({ id: eventId }).update({
    deletedAt: new Date(),
  });

  redirect(`/admin/events?updated=deleted&title=${encodeURIComponent(event.title)}`);
}
