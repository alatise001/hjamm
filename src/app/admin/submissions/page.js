import { getSubmissions } from '@/lib/adminSubmissions';
import SubmissionsInbox from '@/components/admin/submissionsInbox';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const metadata = {
  title: 'Submissions inbox | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

const TABS = ['all', 'prayer', 'volunteer', 'registration'];
const STATUSES = ['all', 'NEW', 'PRAYED_FOR', 'IN_PROGRESS', 'HANDLED'];
const URGENCIES = ['all', 'urgent', 'regular'];

export default async function SubmissionsPage({ searchParams }) {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const params = await searchParams;
  const tab = TABS.includes(params.tab) ? params.tab : 'all';
  const status = STATUSES.includes(params.status) ? params.status : 'all';
  const urgency = URGENCIES.includes(params.urgency) ? params.urgency : 'all';
  const search = params.search ?? '';
  const page = Math.max(1, Number(params.page) || 1);

  const { submissions, total, pageCount, currentPage } = await getSubmissions({
    tab,
    search,
    status,
    urgency,
    page,
  });

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <SubmissionsInbox
          submissions={submissions}
          total={total}
          pageCount={pageCount}
          currentPage={currentPage}
          params={{
            tab,
            search,
            status,
            urgency,
            page: String(currentPage),
          }}
        />
      </div>
    </main>
  );
}
