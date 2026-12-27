import { getAdminMinistries } from '@/lib/adminMinistries';
import MinistriesInbox from '@/components/admin/ministriesInbox';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Ministries | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

const VISIBILITIES = ['all', 'visible', 'hidden'];

export default async function MinistriesPage({ searchParams }) {
  await requireUser();
  const params = await searchParams;
  const visibility = VISIBILITIES.includes(params.visibility)
    ? params.visibility
    : 'all';
  const search = params.search ?? '';
  const page = Math.max(1, Number(params.page) || 1);
  const notice =
    params.created === 'published' && params.name
      ? { name: params.name }
      : null;

  const { ministries, total, pageCount, currentPage } =
    await getAdminMinistries({ search, visibility, page });

  const query = {
    search,
    visibility,
    page: String(currentPage),
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <MinistriesInbox
          ministries={ministries}
          total={total}
          pageCount={pageCount}
          currentPage={currentPage}
          params={query}
          notice={notice}
        />
      </div>
    </main>
  );
}
