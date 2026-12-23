import { notFound } from 'next/navigation';

import { getAdminScheduleEntry } from '@/lib/adminLiturgicalSessions';
import { updateScheduleEntry } from '@/lib/adminLiturgicalSessionsActions';
import LiturgicalScheduleEditForm from '@/components/admin/liturgicalScheduleEditForm';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Edit session | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function EditLiturgicalSessionPage({ params }) {
  await requireUser();
  const { id } = await params;
  const entry = await getAdminScheduleEntry(id);

  if (!entry) {
    notFound();
  }

  return (
    <LiturgicalScheduleEditForm entry={entry} action={updateScheduleEntry} />
  );
}
