import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import AdminShell from '@/components/admin/adminShell';
import EventForm from '@/components/admin/eventForm';
import { getAdminDashboardData } from '@/lib/adminDashboard';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'New event | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function NewEventPage() {
  const user = await requireUser();
  const dashboard = await getAdminDashboardData();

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

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-[#2C2C2C]">
                New event
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-[#4B5563]">
                Create a calendar entry and choose when it goes live.
              </p>
            </div>
          </div>

          <EventForm />
        </div>
      </main>
    </AdminShell>
  );
}
