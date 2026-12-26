import Image from 'next/image';
import Link from 'next/link';

import AdminShell from '@/components/admin/adminShell';
import EventsTable from '@/components/admin/eventsTable';
import { Button } from '@/components/ui/button';
import { getAdminDashboardData } from '@/lib/adminDashboard';
import { getAdminEvents } from '@/lib/adminEvents';
import { requireUser } from '@/lib/auth';
import { EVENT_CATEGORIES } from '@/lib/eventConstants';

export const metadata = {
  title: 'Events | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function AdminEventsPage({ searchParams }) {
  const user = await requireUser();
  const params = await searchParams;
  const status =
    params.status === 'PUBLISHED' ||
    params.status === 'DRAFT' ||
    params.status === 'ARCHIVED'
      ? params.status
      : 'ALL';
  const category = EVENT_CATEGORIES.some(
    ({ value }) => value === params.category,
  )
    ? params.category
    : 'ALL';
  const month =
    typeof params.month === 'string' &&
    /^\d{4}-\d{2}$/.test(params.month)
      ? params.month
      : 'ALL';
  const search = typeof params.search === 'string' ? params.search.trim() : '';
  const page = Math.max(1, Number(params.page) || 1);
  const query = { status, category, month, search, page: String(page) };
  const [events, dashboard] = await Promise.all([
    getAdminEvents({ status, category, month, search, page, limit: 5 }),
    getAdminDashboardData(),
  ]);

  return (
    <AdminShell submissionCount={dashboard.metrics.newSubmissions} user={user}>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1020px]">
          {(params.created || params.updated) && (
            <div
              role="status"
              className="mb-4 rounded-[8px] border border-[#CFE3D6] bg-[#E5F1E9] px-4 py-3"
            >
              <p className="font-switzer text-[13px] font-semibold text-[#225943]">
                {getBannerMessage(params.created, params.updated)}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <h1 className="font-gambetta text-[40px] font-medium leading-[54px] text-[#2C2C2C]">
                Events
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-[#4B5563]">
                Manage events on Home, Events, the calendar and Upcoming Soon.
              </p>
            </div>
            <Button asChild variant="admin" size="sm">
              <Link href="/admin/events/new">
                <Image
                  src="/admin-assets/plus-events.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="size-4"
                />
                New event
              </Link>
            </Button>
          </div>

          <EventsTable
            events={events.entries}
            months={events.months}
            params={query}
            total={events.total}
            page={events.page}
            pageCount={events.pageCount}
          />
        </div>
      </main>
    </AdminShell>
  );
}

function getBannerMessage(created, updated) {
  const codes = {
    created: { published: 'Event published.', draft: 'Event saved as a draft.' },
    updated: {
      published: 'Event published.',
      archived: 'Event archived.',
      deleted: 'Event moved to recently deleted.',
      draft: 'Event unpublished and saved as a draft.',
      default: 'Event changes saved.',
    },
  };

  if (updated) {
    return codes.updated[updated] ?? codes.updated.default;
  }
  if (created) {
    return codes.created[created] ?? codes.created.draft;
  }
  return '';
}
