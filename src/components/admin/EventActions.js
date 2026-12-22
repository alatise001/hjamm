'use client';

import { useState, useTransition } from 'react';
import { Archive, EyeOff, Trash2 } from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import {
  archiveEvent,
  moveEventToDeleted,
  unpublishEvent,
} from '@/lib/adminEventActions';

export default function EventActions({
  eventId,
  status,
  hideIcons = false,
}) {
  const [confirmAction, setConfirmAction] = useState(null);
  const [error, setError] = useState('');
  const [pending, startTransition] = useTransition();

  function runAction() {
    const action =
      confirmAction === 'archive'
        ? archiveEvent
        : confirmAction === 'unpublish'
          ? unpublishEvent
          : moveEventToDeleted;

    setError('');
    startTransition(async () => {
      try {
        await action(eventId);
      } catch (actionError) {
        if (
          actionError &&
          typeof actionError === 'object' &&
          'digest' in actionError &&
          String(actionError.digest).startsWith('NEXT_REDIRECT')
        ) {
          return;
        }

        console.error('Unable to update event', actionError);
        setError('The event could not be updated. Please try again.');
      }
    });
  }

  return (
    <>
      <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
        <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
          More actions
        </h2>
        <div className={`mt-3 flex flex-col ${hideIcons ? 'gap-3' : 'gap-2'}`}>
          {status === 'PUBLISHED' && (
            <Link
              href={`/admin/events/${eventId}/unpublish`}
              className={`flex items-center gap-2 text-left font-switzer font-semibold text-[#8B3A3A] ${
                hideIcons ? 'text-[13px] leading-[18px]' : 'text-[12px]'
              }`}
            >
              {!hideIcons && <EyeOff aria-hidden="true" className="size-4" />}
              Unpublish event
            </Link>
          )}
          <Link
            href={`/admin/events/${eventId}/archive`}
            className={`flex items-center gap-2 text-left font-switzer font-semibold text-[#8B3A3A] ${
              hideIcons ? 'text-[13px] leading-[18px]' : 'text-[12px]'
            }`}
          >
            {!hideIcons && <Archive aria-hidden="true" className="size-4" />}
            Archive event
          </Link>
          <Link
            href={`/admin/events/${eventId}/delete`}
            className={`flex items-center gap-2 text-left font-switzer font-semibold text-[#8B3A3A] ${
              hideIcons ? 'text-[13px] leading-[18px]' : 'text-[12px]'
            }`}
          >
            {!hideIcons && <Trash2 aria-hidden="true" className="size-4" />}
            Move to recently deleted
          </Link>
        </div>
      </section>

      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-action-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C2C2C]/45 px-4"
        >
          <div className="w-full max-w-[420px] rounded-[10px] border border-[#E8E3DD] bg-white p-6 shadow-xl">
            <h2
              id="event-action-title"
              className="font-gambetta text-[24px] font-medium text-[#2C2C2C]"
            >
              {confirmAction === 'archive'
                ? 'Archive this event?'
                : confirmAction === 'unpublish'
                  ? 'Unpublish this event?'
                  : 'Move this event to recently deleted?'}
            </h2>
            <p className="mt-2 font-switzer text-[13px] leading-[19px] text-[#4B5563]">
              {confirmAction === 'archive'
                ? 'It will no longer appear on the public calendar.'
                : confirmAction === 'unpublish'
                  ? 'It will be removed from the public calendar and saved as a draft.'
                  : 'It will be hidden from the Events list and kept for recovery.'}
            </p>
            {error && (
              <p role="alert" className="mt-3 font-switzer text-[12px] text-red-700">
                {error}
              </p>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setConfirmAction(null)}
                className="h-10 rounded-[7px] border-[#E8E3DD] bg-white px-[13px] text-[13px] font-semibold normal-case text-[#8B3A3A]"
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={pending}
                onClick={runAction}
                className="h-10 rounded-[7px] px-[13px] text-[13px] font-semibold normal-case"
              >
                {pending
                  ? 'Updating…'
                  : confirmAction === 'archive'
                    ? 'Archive event'
                      : confirmAction === 'unpublish'
                        ? 'Unpublish event'
                        : 'Move to deleted'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
