import Link from 'next/link';
import { Megaphone } from 'lucide-react';

// Public announcement strip driven by the single SiteSettings record.
export default function AnnouncementBanner({ settings }) {
  if (!settings?.announcementActive || !settings.announcementText) return null;

  const content = (
    <>
      <Megaphone aria-hidden="true" className="size-4 shrink-0" />
      <span>{settings.announcementText}</span>
    </>
  );

  return (
    <div className="fixed inset-x-0 top-0 z-50 flex h-10 items-center justify-center bg-admin-red px-4 font-switzer text-[12px] font-semibold text-white">
      {settings.announcementUrl ? (
        <Link
          href={settings.announcementUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 hover:underline"
        >
          {content}
        </Link>
      ) : (
        <p className="flex items-center gap-2">{content}</p>
      )}
    </div>
  );
}
