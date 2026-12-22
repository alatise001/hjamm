import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { assertAdminSession } from '@/lib/auth';
import { submissionTypeConfig, submissionReference, fetchSubmissions } from '@/lib/adminSubmissions';
import { formatSubmissionTime, shortId } from '@/lib/adminDashboard';

function csvEscape(value) {
  const text = String(value ?? '');

  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export async function GET(request) {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const tab = searchParams.get('tab') || 'all';
  const status = searchParams.get('status') || 'all';
  const dateRange = searchParams.get('dateRange') || 'all';

  const submissions = await fetchSubmissions(tab, '', status, status === 'urgent' ? 'urgent' : 'all');

  let filtered = submissions;

  if (dateRange !== 'all') {
    const days = Number(dateRange);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    filtered = submissions.filter((s) => new Date(s.createdAt) >= cutoff);
  }

  const lines = [
    'Reference,Type,Name,Email,Submitted,Status',
    ...filtered.map((submission) => {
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

  const csv = lines.join('\n');

  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv;charset=utf-8',
      'Content-Disposition': 'attachment; filename="submissions.csv"',
    },
  });
}
