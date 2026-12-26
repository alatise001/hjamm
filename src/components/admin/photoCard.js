import Link from 'next/link';
import Image from 'next/image';

import { routes } from '@/routes';

export default function PhotoCard({ photo, position }) {
  return (
    <Link
      href={routes.adminEditGalleryPhoto(photo.collectionId, photo.id)}
      className="flex min-w-0 flex-col gap-2 rounded-[7px] border border-admin-border bg-white p-2 transition-colors hover:bg-admin-panel"
    >
      <div className="relative aspect-[4/3] w-full flex-shrink-0 overflow-hidden rounded-[6px]">
        {photo.imageUrl ? (
          <Image
            src={photo.imageUrl}
            alt=""
            fill
            unoptimized
            className="object-cover"
            sizes="250px"
          />
        ) : (
          <div className="h-full w-full bg-admin-panel" />
        )}
      </div>
      <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink truncate">
        {position} · {photo.caption || 'Untitled photo'}
      </p>
      <span className="flex items-center gap-7 font-switzer text-[13px] font-semibold leading-[18px] text-admin-red">
        Edit photo
      </span>
    </Link>
  );
}
