import { notFound } from 'next/navigation';

import { getAdminMinistry } from '@/lib/adminMinistries';
import EditMinistryForm from './form';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function EditMinistryPage({ params }) {
  await requireUser();
  const { id } = await params;
  const ministry = await getAdminMinistry(id);

  if (!ministry) notFound();

  return <EditMinistryForm ministry={ministry} />;
}
