import { notFound } from 'next/navigation';

import EventActionResult from '@/components/admin/eventActionResult';
import { getAdminEvent } from '@/lib/adminEvents';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const event = await getAdminEvent(id);

  return {
    title: event ? `Event changes saved | ${event.title}` : 'Event not found',
  };
}

export default async function SavedEventPage({ params }) {
  await requireUser();
  const { id } = await params;
  const event = await getAdminEvent(id);

  if (!event || event.status !== 'PUBLISHED') notFound();

  return (
    <EventActionResult
      event={event}
      heading="Event changes saved"
      description="The edits were saved on the published event."
      statusLabel="Published"
      returnHref="/admin/events"
    />
  );
}
