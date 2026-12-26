import TeamInbox from '@/components/admin/teamInbox';
import { getAdminTeam } from '@/lib/adminTeam';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Team and testimonials | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

const TABS = ['leadership', 'testimonials'];
const ORDERS = ['default', 'name-asc', 'name-desc', 'newest'];

export default async function TeamPage({ searchParams }) {
  await requireUser();
  const params = await searchParams;
  const tab = TABS.includes(params.tab) ? params.tab : 'leadership';
  const order = ORDERS.includes(params.order) ? params.order : 'default';
  const search = params.search ?? '';
  const page = Math.max(1, Number(params.page) || 1);

  const notice =
    (params.created || params.updated) && params.name
      ? {
          action: params.created ? 'created' : 'updated',
          visibility:
            params.created === 'published' ||
            params.updated === 'published',
          name: params.name,
        }
      : null;

  const testimonialNotice =
    params.notice === 'approved' || params.notice === 'hidden'
      ? params.notice
      : null;

  const { entries, total, pageCount, currentPage, pendingCount } =
    await getAdminTeam({ tab, search, order, page });

  const query = {
    search,
    tab,
    order,
    page: String(currentPage),
  };

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <TeamInbox
          entries={entries}
          total={total}
          pageCount={pageCount}
          currentPage={currentPage}
          pendingCount={pendingCount}
          params={query}
          notice={notice}
          testimonialNotice={testimonialNotice}
        />
      </div>
    </main>
  );
}