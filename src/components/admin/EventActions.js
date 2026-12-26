import { Archive, EyeOff, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function EventActions({
  eventId,
  status,
  hideIcons = false,
  canArchive = false,
}) {
  if (!canArchive && status !== 'PUBLISHED') return null;

  return (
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
          {canArchive && (
            <>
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
            </>
          )}
        </div>
    </section>
  );
}
