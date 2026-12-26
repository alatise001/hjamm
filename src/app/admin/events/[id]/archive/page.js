import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';

import AdminShell from '@/components/admin/adminShell';
import EventActionConfirmation from '@/components/admin/eventActionConfirmation';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { getAdminDashboardData } from '@/lib/adminDashboard';
import { getAdminEvent } from '@/lib/adminEvents';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const event = await getAdminEvent(id);

  return {
    title: event
      ? `Archive ${event.title} | HJAMM Admin`
      : 'Event not found',
  };
}

export default async function ArchiveEventPage({ params }) {
  const user = await requireRole('ADMIN')();
  if (user?.denied) return <AdminAccessDenied />;
  const { id } = await params;
  const [event, dashboard] = await Promise.all([
    getAdminEvent(id),
    getAdminDashboardData(),
  ]);

  if (!event || event.deletedAt || event.status === 'ARCHIVED') notFound();

  return (
    <AdminShell submissionCount={dashboard.metrics.newSubmissions} user={user}>
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1020px]">
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-[#8B3A3A]"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Events
          </Link>

          <div className="mt-4">
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-[#2C2C2C]">
              Confirm event action
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-[#4B5563]">
              Review the effect on the public website before continuing.
            </p>
          </div>

          <div className="mt-[19px] flex justify-center">
            <EventActionConfirmation event={event} action="archive" />
          </div>
        </div>
      </main>
    </AdminShell>
  );
}
