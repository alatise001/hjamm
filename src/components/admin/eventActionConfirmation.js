'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import {
  archiveEvent,
  moveEventToDeleted,
  unpublishEvent,
} from '@/lib/adminEventActions';

export default function EventActionConfirmation({ event, action }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState('');
  const isArchive = action === 'archive';
  const isDelete = action === 'delete';

  function handleAction() {
    setError('');
    startTransition(async () => {
      const result = isArchive
        ? await archiveEvent(event.id)
        : isDelete
          ? await moveEventToDeleted(event.id)
          : await unpublishEvent(event.id);

      if (!result.ok) {
        setError(result.message || 'The event could not be updated.');
        return;
      }

      router.push(
        isArchive
          ? `/admin/events/${event.id}/archive/success`
          : isDelete
            ? '/admin/events?updated=deleted'
            : '/admin/events?updated=draft',
      );
    });
  }

  return (
    <section className="w-full max-w-[540px] rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
      <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
        {isArchive
          ? 'Archive this event?'
          : isDelete
            ? 'Move this event to Recently deleted?'
            : 'Unpublish this event?'}
      </h2>
      <p className="mt-3 font-switzer text-[13px] font-semibold leading-[18px] text-[#4B5563]">
        {event.title}
      </p>
      <p className="mt-3 font-switzer text-[14px] leading-[19px] text-[#2C2C2C]">
        {isArchive
          ? 'Archiving removes the event from the public calendar and Upcoming Soon. Staff can still view it under Archived.'
          : isDelete
            ? 'The event will be removed from website placements and can be restored for 30 days. After that it is permanently deleted.'
            : 'The event will be removed from its public placements. Its details stay saved as a draft and can be published again.'}
      </p>
      <div className="mt-3 rounded-[6px] bg-[#F5F1ED] px-[12px] py-[10px] font-switzer text-[12px] leading-[17px] text-[#4B5563]">
        {isArchive
          ? 'Archived items are not deleted.'
          : isDelete
            ? 'Private submission records are managed separately.'
            : 'Existing registration records stay in the private inbox.'}
      </div>
      {error && (
        <p
          role="alert"
          className="mt-3 rounded-[6px] border border-red-200 bg-red-50 px-3 py-2 font-switzer text-[12px] text-red-700"
        >
          {error}
        </p>
      )}
      <div className="mt-3 flex justify-end gap-2">
        <Button
          asChild
          variant="admin-outline"
          size="sm"
          disabled={pending}
        >
          <Link href={`/admin/events/${event.id}`}>Cancel</Link>
        </Button>
        <Button
          type="button"
          disabled={pending}
          onClick={handleAction}
          variant="admin"
          size="sm"
        >
          {pending
            ? isArchive
              ? 'Archiving…'
              : isDelete
                ? 'Moving…'
                : 'Unpublishing…'
            : isArchive
              ? 'Archive event'
              : isDelete
                ? 'Move to recently deleted'
                : 'Unpublish event'}
        </Button>
      </div>
    </section>
  );
}
