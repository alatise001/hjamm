'use server';

import { revalidatePath } from 'next/navigation';

import { db } from '@/prisma/db';
import { assertAdminSession } from '@/lib/auth';
import {
  submissionReference,
  submissionTypeConfig,
  fetchSubmissions,
} from '@/lib/adminSubmissions';

function csvEscape(value) {
  const text = String(value ?? '');

  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export async function exportSubmissionsCsv(filters) {
  await assertAdminSession();

  const { tab = 'all', search = '', status = 'all', urgency = 'all' } = filters;

  const submissions = await fetchSubmissions(tab, search, status, urgency);

  const lines = [
    'Reference,Type,Name,Email,Submitted,Status',
    ...submissions.map((submission) => {
      const createdAt = new Date(submission.createdAt);

      return [
        csvEscape(submission.reference),
        csvEscape(submission.label),
        csvEscape(submission.name),
        csvEscape(submission.email),
        csvEscape(createdAt.toLocaleString('en-GB')),
        csvEscape(submission.tag),
      ].join(',');
    }),
  ];

  return {
    ok: true,
    csv: lines.join('\n'),
    filename: 'submissions.csv',
  };
}

export async function markSubmissionAsReviewed(data) {
  await assertAdminSession();

  const { id, type } = data;
  const config = submissionTypeConfig[type];

  if (!config) {
    throw new Error('Unknown submission type');
  }

  await db.orm[config.collection].where({ id }).update({
    status: 'HANDLED',
    handledAt: new Date(),
  });

  revalidatePath('/admin/submissions');

  return { ok: true };
}

export async function copyReference(data) {
  await assertAdminSession();

  const { id, type } = data;

  return {
    ok: true,
    reference: submissionReference(type, id),
  };
}
