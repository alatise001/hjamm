import { notFound } from 'next/navigation';

import EventActionResult from '@/components/admin/eventActionResult';
import { getAdminEvent } from '@/lib/adminEvents';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const event = await getAdminEvent(id);

  return {
    title: event
      ? `Event archived | ${event.title} | HJAMM Admin`
      : 'Event not found',
  };
}

export default async function ArchiveEventSuccessPage({ params }) {
  await requireUser();
  const { id } = await params;
  const event = await getAdminEvent(id);

  if (!event || event.status !== 'ARCHIVED') notFound();

  return (
    <EventActionResult
      event={event}
      heading="Event archived"
      description="The event is no longer listed as upcoming. Staff can still find it under Archived."
      statusLabel="Archived"
      returnHref="/admin/events?status=ARCHIVED"
    />
  );
}
