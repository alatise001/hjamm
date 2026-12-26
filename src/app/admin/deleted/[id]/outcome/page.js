import { notFound } from 'next/navigation';

import RestoreDeletedActionResult from '@/components/admin/restoreDeletedActionResult';
import { getRestorableItem } from '@/lib/adminDeleted';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const item = await getRestorableItem(id);

  return {
    title: item
      ? 'Restore outcome | HJAMM Admin'
      : 'Restore outcome not found',
  };
}

export default async function RestoreOutcomePage({ params }) {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const { id } = await params;
  const item = await getRestorableItem(id);

  if (!item) notFound();

  return <RestoreDeletedActionResult item={item} />;
}
