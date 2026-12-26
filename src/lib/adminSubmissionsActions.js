'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import {
  csvEscape,
  fetchSubmissions,
  submissionTypeConfig,
  updateSubmissionData,
} from '@/lib/data/admin/submissions';
import { requireRole } from '@/lib/auth';
import { forbidden, publicError } from '@/lib/errors';

const updateSchema = z.object({
  id: z.string(),
  type: z.enum(['prayer', 'volunteer', 'registration']),
  status: z.string(),
  urgent: z.boolean().optional(),
});

export async function updateSubmission(previousState, formData) {
  void previousState;
  try {
    const actor = await requireRole('ADMIN')();
    if (actor?.denied) throw forbidden();
    const parsed = updateSchema.parse({
      id: formData.get('id'),
      type: formData.get('type'),
      status: formData.get('status'),
      urgent:
        formData.get('urgent') === 'true'
          ? true
          : formData.get('urgent') === 'false'
            ? false
            : undefined,
    });
    const submission = await updateSubmissionData(parsed);
    revalidatePath('/admin/submissions');
    revalidatePath(`/admin/submissions/${parsed.id}`);
    return {
      ok: true,
      message: 'Submission updated.',
      submission,
    };
  } catch (error) {
    return publicError(error);
  }
}

export async function markSubmissionAsReviewed(data) {
  const formData = new FormData();
  formData.set('id', data.id);
  formData.set('type', data.type);
  formData.set('status', 'HANDLED');
  if (data.urgent !== undefined) formData.set('urgent', String(data.urgent));
  return updateSubmission(null, formData);
}

export async function exportSubmissionsCsv(filters) {
  try {
    const actor = await requireRole('ADMIN')();
    if (actor?.denied) throw forbidden();
    const records = await fetchSubmissions({
      type: filters.type ?? 'all',
      status: filters.status ?? 'all',
      days: filters.days ?? 'all',
    });
    const headers = [
      'reference',
      'type',
      'status',
      'urgent',
      'name',
      'email',
      'phone',
      'message',
      'event_or_ministry',
      'guests',
      'created_at',
    ];
    const lines = records.map((record) =>
      [
        record.reference,
        submissionTypeConfig[record.type].label,
        record.status,
        record.urgent ? 'Yes' : 'No',
        record.name,
        record.email,
        record.phone,
        record.message,
        record.eventTitle || record.ministryName,
        record.guests ?? '',
        new Date(record.createdAt).toISOString(),
      ]
        .map(csvEscape)
        .join(','),
    );
    return {
      ok: true,
      fileName: `hjamm-submissions-${new Date().toISOString().slice(0, 10)}.csv`,
      csv: [headers.join(','), ...lines].join('\r\n'),
    };
  } catch (error) {
    return publicError(error);
  }
}

export async function copyReference({ id, type }) {
  if (!submissionTypeConfig[type]) {
    return { ok: false, message: 'Invalid submission type.' };
  }
  return { ok: true, reference: String(id) };
}
