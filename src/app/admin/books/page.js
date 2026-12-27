import { getAdminBooks } from '@/lib/adminBooks';
import BooksInbox from '@/components/admin/booksInbox';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Books | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

const TABS = ['all', 'visible', 'hidden'];
const ORDERS = ['default', 'title-asc'];

export default async function BooksPage({ searchParams }) {
  await requireUser();
  const params = await searchParams;
  const tab = TABS.includes(params.tab) ? params.tab : 'all';
  const status = TABS.includes(params.status) ? params.status : 'all';
  const order = ORDERS.includes(params.order) ? params.order : 'default';
  const search = params.search ?? '';
  const page = Math.max(1, Number(params.page) || 1);

  const notice =
    (params.created || params.updated) && params.name
      ? {
          name: params.name,
          action: params.created ? 'created' : 'updated',
          visibility: params.created || params.updated,
        }
      : null;

  const { entries, total, pageCount, currentPage } = await getAdminBooks({
    search,
    tab,
    status,
    order,
    page,
  });

  const query = {
    search,
    tab,
    status,
    order,
    page: String(currentPage),
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <BooksInbox
          entries={entries}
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
