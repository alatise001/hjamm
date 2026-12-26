import Link from 'next/link';
import Image from 'next/image';

import { routes } from '@/routes';
import { formatDate } from '@/lib/date';
import { Badge } from '@/components/ui/badge';

export default function CollectionCard({ collection }) {
  return (
    <Link
      href={routes.adminManageGalleryCollection(collection.id)}
      className="flex min-w-0 flex-col overflow-hidden rounded-[9px] border border-admin-border bg-white transition-shadow hover:shadow-md"
    >
      <div className="relative h-[154px] w-full overflow-hidden">
        {collection.coverImage ? (
          <Image
            src={collection.coverImage}
            alt=""
            fill
            unoptimized
            className="object-cover"
            sizes="340px"
          />
        ) : (
          <div className="h-full w-full bg-admin-panel" />
        )}
      </div>
      <div className="flex flex-col gap-2 p-[14px_15px]">
        <p className="font-gambetta text-[18px] font-medium leading-[25px] text-admin-ink truncate">
          {collection.title}
        </p>
        <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
          {collection.photoCount} photo{collection.photoCount === 1 ? '' : 's'} ·
          Updated {formatDate(collection.updatedAt)}
        </p>
        <div className="flex items-center justify-between gap-3 pt-2">
          <span className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-red">
            Manage collection
          </span>
          <Badge
            variant="outline"
            className={`rounded-full border-transparent px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${
              collection.isPublished
                ? 'bg-admin-success-bg text-admin-success-text'
                : 'bg-admin-draft-bg text-admin-draft-text'
            }`}
          >
            {collection.isPublished ? 'Published' : 'Draft'}
          </Badge>
        </div>
      </div>
    </Link>
  );
}
