import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import AdminShell from '@/components/admin/adminShell';
import EventForm from '@/components/admin/eventForm';
import { getAdminDashboardData } from '@/lib/adminDashboard';
import { getAdminEvent } from '@/lib/adminEvents';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const event = await getAdminEvent(id);

  return {
    title: event
      ? `${event.status === 'PUBLISHED' ? event.title : `Edit ${event.title}`} | HJAMM Admin`
      : 'Event not found',
  };
}

export default async function EditEventPage({ params }) {
  const user = await requireUser();
  const { id } = await params;
  const [event, dashboard] = await Promise.all([
    getAdminEvent(id),
    getAdminDashboardData(),
  ]);

  if (!event) notFound();

  if (!event.bannerImageUrl) {
    event.bannerImageUrl = '/admin-assets/event-banner.png';
  }

  const isArchived = event.status === 'ARCHIVED';
  const isPublished = event.status === 'PUBLISHED';
  const archivedDate = isArchived
    ? new Intl.DateTimeFormat('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: 'Africa/Lagos',
      }).format(new Date(event.updatedAt))
    : '';

  return (
    <AdminShell submissionCount={dashboard.metrics.newSubmissions} user={user}>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1020px]">
          <Link
            href={isArchived ? '/admin/events?status=ARCHIVED' : '/admin/events'}
            className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-[#8B3A3A]"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Events
          </Link>

          {!isPublished && (
            <div className="mt-4">
              <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-[#2C2C2C]">
                {isArchived ? event.title : 'Edit event'}
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-[#4B5563]">
                {isArchived
                  ? `Archived on ${archivedDate} · This event is no longer upcoming.`
                  : 'Update event details and choose when the changes go live.'}
              </p>
            </div>
          )}

          <EventForm
            event={event}
            readOnly={isArchived}
            pageHeading={
              isPublished
                ? {
                    title: event.title,
                    description:
                      'Edit a published event. Saved changes go live on the website.',
                  }
                : undefined
            }
          />
        </div>
      </main>
    </AdminShell>
  );
}
