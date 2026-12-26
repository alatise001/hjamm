import { notFound } from 'next/navigation';

import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import SubmissionDetail from '@/components/admin/submissionDetail';
import { getSubmission } from '@/lib/adminSubmissions';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function validType(value) {
  return ['prayer', 'volunteer', 'registration'].includes(value)
    ? value
    : null;
}

export async function generateMetadata({ params, searchParams }) {
  const { id } = await params;
  const type = validType((await searchParams).type);
  const submission = type ? await getSubmission(id, type) : null;
  return {
    title: submission
      ? `${submission.title} | HJAMM Admin`
      : 'Submission not found',
  };
}

export default async function SubmissionDetailPage({ params, searchParams }) {
  const actor = await requireRole('ADMIN')();
  if (actor?.denied) return <AdminAccessDenied />;
  const { id } = await params;
  const type = validType((await searchParams).type);
  if (!type) notFound();
  const submission = await getSubmission(id, type);
  if (!submission) notFound();

  return <SubmissionDetail submission={submission} />;
}
