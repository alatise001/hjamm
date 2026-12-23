import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';

import { routes } from '@/routes';
import { getDeletedItem } from '@/lib/adminDeleted';
import RestoreDeletedForm from '@/components/admin/restoreDeletedForm';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Restore deleted item | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function RestoreDeletedPage({ params }) {
  await requireUser();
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
