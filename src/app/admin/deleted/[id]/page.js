import { notFound } from 'next/navigation';

import { getDeletedItem } from '@/lib/adminDeleted';
import RestoreDeletedForm from '@/components/admin/restoreDeletedForm';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const metadata = {
  title: 'Restore deleted item | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function RestoreDeletedPage({ params }) {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const { id } = await params;
  const item = await getDeletedItem(id);

  if (!item) notFound();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <RestoreDeletedForm item={item} />
      </div>
    </main>
  );
}
