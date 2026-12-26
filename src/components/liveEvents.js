'use client';

import { useState, useSyncExternalStore } from 'react';
import { Clock1 } from 'lucide-react';

import LiveSessionPop from '@/components/liveSessionPop';
import Modal from '@/components/modal';
import { Button } from '@/components/ui/button';
import { formatCalendarDate } from '@/lib/calemdarFunctions';
import { formatScheduleTime } from '@/lib/date';

const subscribeToViewerTimezone = () => () => {};

export default function LiveEvents({
  when,
  time,
  title,
  description,
  startDate,
  endDate,
  youtubeUrl,
}) {
  const [open, setOpen] = useState(false);
  const viewerTimeZone = useSyncExternalStore(
    subscribeToViewerTimezone,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => null,
  );
  const localTime =
    startDate && viewerTimeZone
      ? formatScheduleTime(startDate, viewerTimeZone)
      : time;
  const isLive = when === 'live';

  function addToGoogleCalendar() {
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: title || '',
      dates: `${formatCalendarDate(startDate)}/${formatCalendarDate(endDate || startDate)}`,
      details: description || '',
    });
    window.open(
      `https://calendar.google.com/calendar/render?${params.toString()}`,
      '_blank',
      'noopener,noreferrer',
    );
  }

  return (
    <div
      className={`flex flex-col gap-6 rounded-[10px] border px-6 py-7 lg:flex-row lg:items-center lg:gap-8 lg:px-8 ${
        isLive
          ? 'border-[#8B3A3A] bg-[#8B3A3A] text-white shadow-lg'
          : 'border-[#8B3A3A40] bg-[#F5F1ED] text-[#2C2C2C]'
      }`}
    >
      <div className="min-w-[120px] text-center lg:text-left">
        <p
          className={`font-switzer text-[14px] uppercase tracking-[1.4px] ${
            isLive ? 'text-white/80' : 'text-[#9CA3AF]'
          }`}
        >
          {isLive ? 'Live now' : 'Upcoming'}
        </p>
        <p
          className={`flex items-center justify-center gap-2 font-switzer text-[24px] font-medium lg:justify-start ${
            isLive ? 'text-white' : 'text-[#8B3A3A]'
          }`}
        >
          <Clock1 aria-hidden="true" className="size-5" />
          {localTime}
        </p>
      </div>

      <div className="min-w-0 flex-1 text-center lg:text-left">
        <h3 className="font-gambetta text-[24px] font-medium leading-8 tracking-[-0.24px]">
          {title}
        </h3>
        <p
          className={`mt-1 font-switzer text-[15px] leading-6 ${
            isLive ? 'text-white/80' : 'text-[#6B7280]'
          }`}
        >
          {description}
        </p>
      </div>

      {isLive ? (
        <Button
          type="button"
          disabled={!youtubeUrl}
          onClick={() => setOpen(true)}
          className="h-auto shrink-0 bg-white px-5 py-3 text-[#8B3A3A] normal-case"
        >
          Enter Live Session
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          onClick={addToGoogleCalendar}
          className="h-auto shrink-0 border-[#8B3A3A] px-7 py-3 text-[#8B3A3A] normal-case hover:bg-white"
        >
          Remind Me
        </Button>
      )}

      <Modal isOpen={open} maxWidth="w-fit" onClose={() => setOpen(false)}>
        <LiveSessionPop
          onClose={() => setOpen(false)}
          title={title}
          youtubeUrl={youtubeUrl}
        />
      </Modal>
    </div>
  );
}
