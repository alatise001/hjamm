import { getDeletedRecords } from '@/lib/adminDeleted';
import DeletedTable from '@/components/admin/deletedTable';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const metadata = {
  title: 'Recently deleted | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

const CONTENT_TYPES = [
  'Event',
  'Gallery',
  'Book',
  'Ministry',
  'Team member',
  'Testimonial',
  'Gallery photo',
];

export default async function DeletedPage({ searchParams }) {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const params = await searchParams;
  const search = params.search ?? '';
  const type = CONTENT_TYPES.includes(params.type) ? params.type : '';
  const page = Math.max(1, Number(params.page) || 1);

  const { entries, total, pageCount, currentPage } =
    await getDeletedRecords({ search, type, page });

  const query = {
    search,
    type,
    page: String(currentPage),
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <section className="flex flex-col gap-[19px]">
          <div className="flex flex-col gap-4">
            <h1 className="font-gambetta text-[38px] font-medium leading-[52px] text-admin-ink">
              Recently deleted
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Restore removed content before it is permanently deleted.
            </p>
          </div>

          <DeletedTable
            entries={entries}
            total={total}
            pageCount={pageCount}
            currentPage={currentPage}
            search={search}
            type={type}
            params={query}
          />
        </section>
      </div>
    </main>
  );
}
