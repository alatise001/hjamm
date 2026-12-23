import Image from 'next/image';
import Link from 'next/link';

import AdminShell from '@/components/admin/adminShell';
import EventsTable from '@/components/admin/eventsTable';
import { getAdminDashboardData } from '@/lib/adminDashboard';
import { getAdminEvents } from '@/lib/adminEvents';
import { requireUser } from '@/lib/auth';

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
  const [events, dashboard] = await Promise.all([
    getAdminEvents(),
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
                Event{' '}
                {params.updated
                  ? params.updated === 'published'
                    ? 'published'
                    : params.updated === 'archived'
                      ? 'archived'
                      : params.updated === 'deleted'
                        ? 'moved to recently deleted'
                        : params.updated === 'draft'
                          ? 'unpublished'
                        : 'updated'
                  : params.created === 'published'
                    ? 'published'
                    : 'saved as a draft'}
              </p>
              {params.title && (
                <p className="mt-1 font-switzer text-[12px] text-[#4B5563]">
                  {params.title}.{' '}
                  {(params.updated ?? params.created) === 'published'
                    ? 'The event is now listed as upcoming.'
                    : params.updated
                      ? params.updated === 'archived'
                        ? 'The event was moved to Archived.'
                        : params.updated === 'deleted'
                          ? 'The event was moved to Recently deleted.'
                          : params.updated === 'draft'
                            ? 'The event was unpublished and saved as a draft.'
                            : 'The event changes were saved.'
                      : 'The event was saved and remains private.'}
                </p>
              )}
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
            <Link
              href="/admin/events/new"
              className="inline-flex h-[34px] w-fit items-center gap-2 rounded-[7px] bg-[#8B3A3A] px-[13px] py-[9px] font-switzer text-[13px] font-semibold text-white"
            >
              <Image
                src="/admin-assets/plus-events.svg"
                alt=""
                width={16}
                height={16}
                className="size-4"
              />
              New event
            </Link>
          </div>

          <EventsTable events={events} initialStatus={status} />
        </div>
      </main>
    </AdminShell>
  );
}
