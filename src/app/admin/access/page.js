import { getAdminUsers } from '@/lib/adminAccess';
import AccessTable from '@/components/admin/accessTable';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const metadata = {
  title: 'Access and roles | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

const ROLES = ['ADMIN', 'EDITOR'];

export default async function AccessPage({ searchParams }) {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const params = await searchParams;
  const search = params.search ?? '';
  const role = ROLES.includes(params.role) ? params.role : '';
  const page = Math.max(1, Number(params.page) || 1);

  const { entries, total, totalCount, pageCount, currentPage } =
    await getAdminUsers({ search, role, page });

  const query = {
    search,
    role,
    page: String(currentPage),
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <AccessTable
          entries={entries}
          total={total}
          totalCount={totalCount}
          pageCount={pageCount}
          currentPage={currentPage}
          search={search}
          role={role}
          params={query}
        />
      </div>
    </main>
  );
}
