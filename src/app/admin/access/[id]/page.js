import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';

import { routes } from '@/routes';
import { getAdminUserById } from '@/lib/adminAccess';
import DashboardUserForm from '@/components/admin/dashboardUserForm';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ManageDashboardUserPage({ params }) {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const { id } = await params;
  const profile = await getAdminUserById(id);

  if (!profile) notFound();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminAccess}
          className="flex w-fit items-center gap-[7px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-[14px] text-admin-red" />
          Access and roles
        </Link>

        <DashboardUserForm profile={profile} />
      </div>
    </main>
  );
}
