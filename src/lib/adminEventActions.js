'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import {
  getAdminEvent,
  createEventData,
  updateEventData,
  archiveEventData,
  unpublishEventData,
  softDeleteEventData,
} from '@/lib/adminEvents';
import { requireUser, requireRole } from '@/lib/auth';
import { publicError, logServerError } from '@/lib/errors';
import { parseOrThrow } from '@/lib/validation';

const eventSchema = z.object({
  title: z.string().min(1, 'Event title is required.').max(200),
  category: z.enum([
    'WORKSHOP',
    'RETREAT',
    'CONVENTION',
    'YOUTH',
    'LITURGICAL',
    'PRAYER',
  ]),
  summary: z.string().max(500).optional().nullable(),
  description: z.string().min(1, 'Description is required.'),
  startDate: z.string().min(1, 'Start date is required.'),
  endDate: z.string().optional().nullable(),
  venue: z.string().max(200).optional().nullable(),
  fee: z
    .string()
    .regex(/^\d*\.?\d*$/, 'Enter a valid fee.')
    .optional()
    .nullable(),
  currency: z.string().min(1, 'Currency is required.').max(10),
  capacity: z
    .string()
    .regex(/^\d+$/, 'Enter a valid capacity.')
    .optional()
    .nullable(),
  registrationUrl: z.string().url('Enter a valid URL.').optional().nullable(),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
});

function revalidateEvent(event) {
  revalidatePath('/admin/events');
  revalidatePath('/events');
  revalidatePath('/');
  if (event && event.slug) revalidatePath(`/events/${event.slug}`);
}

export async function createEvent(previousState, formData) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return publicError({ ok: false, message: 'You must be signed in.', code: 'UNAUTHORIZED' });
  }

  let parsed;
  try {
    const raw = Object.fromEntries(formData.entries());
    parsed = parseOrThrow(eventSchema, raw);
  } catch (error) {
    return publicError(error);
  }

  let event;
  try {
    event = await createEventData({
      userId: user.id,
      title: parsed.title,
      category: parsed.category,
      summary: parsed.summary,
      description: parsed.description,
      startDate: parsed.startDate,
      endDate: parsed.endDate ?? undefined,
      venue: parsed.venue,
      fee: parsed.fee,
      currency: parsed.currency,
      capacity: parsed.capacity,
      registrationUrl: parsed.registrationUrl,
      status: parsed.status,
    });
  } catch (error) {
    return publicError(error);
  }

  revalidateEvent(event);
  return { ok: true, message: 'Event created.', eventId: event.id };
}

export async function updateEvent(previousState, formData) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return publicError({ ok: false, message: 'You must be signed in.', code: 'UNAUTHORIZED' });
  }

  const raw = Object.fromEntries(formData.entries());
  const eventId = raw.eventId;
  if (!eventId) {
    return publicError({ ok: false, message: 'Event id is required.', code: 'VALIDATION_ERROR' });
  }

  let parsed;
  try {
    parsed = parseOrThrow(eventSchema, raw);
  } catch (error) {
    return publicError(error);
  }

  let event;
  try {
    event = await updateEventData({
      userId: user.id,
      id: eventId,
      title: parsed.title,
      category: parsed.category,
      summary: parsed.summary,
      description: parsed.description,
      startDate: parsed.startDate,
      endDate: parsed.endDate ?? undefined,
      venue: parsed.venue,
      fee: parsed.fee,
      currency: parsed.currency,
      capacity: parsed.capacity,
      registrationUrl: parsed.registrationUrl,
      status: parsed.status,
    });
  } catch (error) {
    return publicError(error);
  }

  revalidateEvent(event);
  return { ok: true, message: 'Event changes saved.', eventId: event.id };
}

export async function archiveEvent(eventId) {
  let user;
  try {
    user = await requireRole('ADMIN')();
  } catch {
    return publicError({ ok: false, message: 'You must be signed in.', code: 'UNAUTHORIZED' });
  }
  if (user?.denied) {
    return publicError({ ok: false, message: 'You do not have permission to do that.', code: 'FORBIDDEN' });
  }

  if (!eventId) {
    return publicError({ ok: false, message: 'Event id is required.', code: 'VALIDATION_ERROR' });
  }

  let event;
  try {
    event = await archiveEventData({ userId: user.id, id: eventId });
  } catch (error) {
    return publicError(error);
  }

  revalidateEvent(event);
  return { ok: true, message: 'Event archived.', eventId: event.id };
}

export async function unpublishEvent(eventId) {
  let user;
  try {
    user = await requireRole('ADMIN')();
  } catch {
    return publicError({ ok: false, message: 'You must be signed in.', code: 'UNAUTHORIZED' });
  }
  if (user?.denied) {
    return publicError({ ok: false, message: 'You do not have permission to do that.', code: 'FORBIDDEN' });
  }

  if (!eventId) {
    return publicError({ ok: false, message: 'Event id is required.', code: 'VALIDATION_ERROR' });
  }

  let event;
  try {
    event = await unpublishEventData({ userId: user.id, id: eventId });
  } catch (error) {
    return publicError(error);
  }

  revalidateEvent(event);
  return { ok: true, message: 'Event unpublished.', eventId: event.id };
}

export async function moveEventToDeleted(eventId) {
  let user;
  try {
    user = await requireRole('ADMIN')();
  } catch {
    return publicError({ ok: false, message: 'You must be signed in.', code: 'UNAUTHORIZED' });
  }
  if (user?.denied) {
    return publicError({ ok: false, message: 'You do not have permission to do that.', code: 'FORBIDDEN' });
  }

  if (!eventId) {
    return publicError({ ok: false, message: 'Event id is required.', code: 'VALIDATION_ERROR' });
  }

  let event;
  try {
    event = await softDeleteEventData({ userId: user.id, id: eventId });
  } catch (error) {
    return publicError(error);
  }

  revalidateEvent(event);
  revalidatePath('/admin/deleted');
  return { ok: true, message: 'Event moved to recently deleted.', eventId: event.id };
}
