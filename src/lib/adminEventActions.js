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
import { isObjectIdString } from '@/lib/defaults';

const ALLOWED_STATUSES = ['DRAFT', 'PUBLISHED'];

const eventSchema = z.object({
  title: z.string().min(1, 'Event title is required.').max(200),
  category: z.enum([
    'WORKSHOP',
    'RETREAT',
    'CONVENTION',
    'YOUTH',
    'LITURGICAL',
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
  capacity: z
    .string()
    .regex(/^\d+$/, 'Enter a valid capacity.')
    .optional()
    .nullable(),
  registrationUrl: z.string().url('Enter a valid URL.').optional().nullable(),
  status: z.enum(ALLOWED_STATUSES),
});

const OPTIONAL_STRING_FIELDS = ['summary', 'endDate', 'venue', 'fee', 'capacity', 'registrationUrl'];

function cleanRaw(raw) {
  const cleaned = { ...raw };
  for (const field of OPTIONAL_STRING_FIELDS) {
    if (cleaned[field] === '') {
      cleaned[field] = undefined;
    }
  }
  return cleaned;
}

function fieldErrorsFromZodError(zodError) {
  const fieldErrors = {};
  for (const issue of zodError.issues) {
    const path = issue.path.join('.');
    fieldErrors[path] = issue.message;
  }
  return fieldErrors;
}

function revalidateEvent(event) {
  revalidatePath('/admin/events');
  revalidatePath('/events');
  revalidatePath('/');
  if (event && event.slug) revalidatePath(`/events/${event.slug}`);
}

function successResult(message, values = {}, eventId) {
  return { ok: true, message, fieldErrors: {}, values, eventId };
}

function failureResult(message, values = {}, fieldErrors = {}, code = 'VALIDATION_ERROR') {
  return { ok: false, message, fieldErrors, values, code };
}

function serverErrorResult(error, values = {}) {
  const err = publicError(error);
  return { ok: false, message: err.message, fieldErrors: {}, values, code: err.code };
}

export async function createEvent(previousState, formData) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return failureResult('You must be signed in.', {}, {}, 'UNAUTHORIZED');
  }

  const raw = cleanRaw(Object.fromEntries(formData.entries()));
  const values = { ...raw };

  const result = eventSchema.safeParse(raw);
  if (!result.success) {
    return failureResult('Invalid input.', values, fieldErrorsFromZodError(result.error), 'VALIDATION_ERROR');
  }
  const parsed = result.data;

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
      currency: 'NGN',
      capacity: parsed.capacity,
      registrationUrl: parsed.registrationUrl,
      status: parsed.status,
    });
  } catch (error) {
    return serverErrorResult(error, values);
  }

  revalidateEvent(event);
  return successResult('Event created.', values, event.id);
}

export async function updateEvent(previousState, formData) {
  let user;
  try {
    user = await requireUser();
  } catch {
    return failureResult('You must be signed in.', {}, {}, 'UNAUTHORIZED');
  }

  const raw = cleanRaw(Object.fromEntries(formData.entries()));
  const values = { ...raw };
  const eventId = raw.eventId;

  if (!eventId || !isObjectIdString(eventId)) {
    return failureResult('Event id is required.', values, {}, 'VALIDATION_ERROR');
  }

  let existing;
  try {
    existing = await getAdminEvent(eventId);
  } catch (error) {
    return serverErrorResult(error, values);
  }
  if (!existing) {
    return failureResult('Event not found.', values, {}, 'NOT_FOUND');
  }
  if (existing.status === 'ARCHIVED') {
    return failureResult('Cannot edit an archived event.', values, {}, 'FORBIDDEN');
  }
  if (existing.deletedAt) {
    return failureResult('Cannot edit a deleted event.', values, {}, 'FORBIDDEN');
  }

  const result = eventSchema.safeParse(raw);
  if (!result.success) {
    return failureResult('Invalid input.', values, fieldErrorsFromZodError(result.error), 'VALIDATION_ERROR');
  }
  const parsed = result.data;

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
      currency: existing.currency,
      capacity: parsed.capacity,
      registrationUrl: parsed.registrationUrl,
      status: parsed.status,
    });
  } catch (error) {
    return serverErrorResult(error, values);
  }

  revalidateEvent(event);
  return successResult('Event changes saved.', values, event.id);
}

export async function archiveEvent(eventId) {
  let user;
  try {
    user = await requireRole('ADMIN')();
  } catch {
    return failureResult('You must be signed in.', { eventId }, {}, 'UNAUTHORIZED');
  }
  if (user?.denied) {
    return failureResult('You do not have permission to do that.', { eventId }, {}, 'FORBIDDEN');
  }

  if (!eventId || !isObjectIdString(eventId)) {
    return failureResult('Event id is required.', { eventId }, {}, 'VALIDATION_ERROR');
  }

  let event;
  try {
    event = await archiveEventData({ userId: user.id, id: eventId });
  } catch (error) {
    return serverErrorResult(error, { eventId });
  }

  revalidateEvent(event);
  return successResult('Event archived.', { eventId }, event.id);
}

export async function unpublishEvent(eventId) {
  let user;
  try {
    user = await requireRole('EDITOR', 'ADMIN')();
  } catch {
    return failureResult('You must be signed in.', { eventId }, {}, 'UNAUTHORIZED');
  }
  if (user?.denied) {
    return failureResult('You do not have permission to do that.', { eventId }, {}, 'FORBIDDEN');
  }

  if (!eventId || !isObjectIdString(eventId)) {
    return failureResult('Event id is required.', { eventId }, {}, 'VALIDATION_ERROR');
  }

  let event;
  try {
    event = await unpublishEventData({ userId: user.id, id: eventId });
  } catch (error) {
    return serverErrorResult(error, { eventId });
  }

  revalidateEvent(event);
  return successResult('Event unpublished.', { eventId }, event.id);
}

export async function moveEventToDeleted(eventId) {
  let user;
  try {
    user = await requireRole('ADMIN')();
  } catch {
    return failureResult('You must be signed in.', { eventId }, {}, 'UNAUTHORIZED');
  }
  if (user?.denied) {
    return failureResult('You do not have permission to do that.', { eventId }, {}, 'FORBIDDEN');
  }

  if (!eventId || !isObjectIdString(eventId)) {
    return failureResult('Event id is required.', { eventId }, {}, 'VALIDATION_ERROR');
  }

  let event;
  try {
    event = await softDeleteEventData({ userId: user.id, id: eventId });
  } catch (error) {
    return serverErrorResult(error, { eventId });
  }

  revalidateEvent(event);
  revalidatePath('/admin/deleted');
  return successResult('Event moved to recently deleted.', { eventId }, event.id);
}
