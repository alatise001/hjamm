import Link from 'next/link';
import Image from 'next/image';

import { routes } from '@/routes';

export default function PhotoCard({ photo, position }) {
  return (
    <Link
      href={`${routes.adminGallery}/${photo.collectionId}/photos/${photo.id}`}
      className="flex flex-col gap-7 p-[7px] w-[250px] shrink-0 rounded-[7px] border border-admin-border bg-white transition-colors hover:bg-admin-panel"
    >
      <div className="relative h-[99px] w-full flex-shrink-0 overflow-hidden rounded-[6px]">
        {photo.imageUrl ? (
          <Image
            src={photo.imageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="250px"
          />
        ) : (
          <div className="h-full w-full bg-admin-panel" />
        )}
      </div>
      <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink truncate">
        {position} · {photo.title}
      </p>
      <span className="flex items-center gap-7 font-switzer text-[13px] font-semibold leading-[18px] text-admin-red">
        Edit photo
      </span>
    </Link>
  );
}
