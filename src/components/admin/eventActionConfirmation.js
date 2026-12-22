'use client';

import Link from 'next/link';
import { useTransition } from 'react';

import { Button } from '@/components/ui/button';
import {
  archiveEvent,
  moveEventToDeleted,
  unpublishEvent,
} from '@/lib/adminEventActions';

export default function EventActionConfirmation({ event, action }) {
  const [pending, startTransition] = useTransition();
  const isArchive = action === 'archive';
  const isDelete = action === 'delete';

  function handleAction() {
    startTransition(async () => {
      if (isArchive) {
        await archiveEvent(event.id);
      } else if (isDelete) {
        await moveEventToDeleted(event.id);
      } else {
        await unpublishEvent(event.id);
      }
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
      <div className="mt-3 flex justify-end gap-2">
        <Button
          asChild
          variant="outline"
          disabled={pending}
          className="h-10 rounded-[7px] border-[#E8E3DD] bg-white px-[13px] text-[13px] font-semibold normal-case text-[#8B3A3A]"
        >
          <Link href={`/admin/events/${event.id}`}>Cancel</Link>
        </Button>
        <Button
          type="button"
          disabled={pending}
          onClick={handleAction}
          className="h-10 rounded-[7px] px-[13px] text-[13px] font-semibold normal-case"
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
