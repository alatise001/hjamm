import { notFound } from 'next/navigation';

import { getAdminTeamMember } from '@/lib/adminTeam';
import EditTeamForm from './form';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function EditTeamPage({ params }) {
  await requireUser();
  const { id } = await params;
  const profile = await getAdminTeamMember(id);

  if (!profile) notFound();

  return <EditTeamForm profile={profile} />;
}
