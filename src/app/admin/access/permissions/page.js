import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { routes } from '@/routes';
import PermissionsMatrix from '@/components/admin/permissionsMatrix';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const metadata = {
  title: 'Role permissions | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function RolePermissionsPage() {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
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

        <section className="mt-[19px] flex flex-col gap-[19px]">
          <div className="flex flex-col gap-3">
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              Role permissions
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Compare what each dashboard role can access.
            </p>
          </div>

          <PermissionsMatrix />
        </section>
      </div>
    </main>
  );
}
