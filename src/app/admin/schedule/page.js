import { getAdminScheduleEntries } from '@/lib/adminLiturgicalSessions';
import LiturgicalSessionsInbox from '@/components/admin/liturgicalSessionsInbox';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Liturgical schedule | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

const TABS = ['all', 'recurring', 'one-time'];
const STATUSES = ['all', 'published', 'draft'];

export default async function LiturgicalSchedulePage({ searchParams }) {
  await requireUser();
  const params = await searchParams;
  const tab = TABS.includes(params.tab) ? params.tab : 'all';
  const status = STATUSES.includes(params.status) ? params.status : 'all';
  const timezone = params.timezone ?? 'all';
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

  const { entries, total, pageCount, currentPage } = await getAdminScheduleEntries({
    search,
    tab,
    status,
    timezone,
    page,
  });

  const query = {
    search,
    tab,
    status,
    timezone,
    page: String(currentPage),
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <LiturgicalSessionsInbox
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
