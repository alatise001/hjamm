import Link from 'next/link';
import Image from 'next/image';

import { routes } from '@/routes';
import { formatSubmissionTime } from '@/lib/date';

export default function SubmittedPhotoCard({ photo }) {
  const collectionTitle = photo.collection?.title || 'Unknown collection';
  const submittedAt = photo.createdAt ? formatSubmissionTime(new Date(photo.createdAt)) : '';
  const reviewUrl = routes.adminReviewSubmittedPhoto(photo.id);

  return (
    <div
      className="flex items-center gap-3 bg-white px-4 py-3 transition-colors hover:bg-admin-panel"
    >
      <div className="relative size-[62px] shrink-0 rounded-[6px] overflow-hidden">
        <Image
          src={photo.imageUrl}
          alt={`Preview of ${photo.caption || 'submitted photo'}`}
          fill
          unoptimized
          className="object-cover"
          sizes="62px"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-switzer text-[14px] font-semibold leading-[19px] text-admin-ink truncate">
            {photo.caption || 'Untitled'}
        </p>
        <p className="font-switzer text-[12px] leading-[17px] text-admin-muted truncate">
          {photo.submittedBy
            ? `Submitted by ${photo.submittedBy}`
            : collectionTitle}
        </p>
        <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
          Submitted {submittedAt}
        </p>
      </div>
      <span className="flex items-center gap-2 rounded-[18px] bg-[#F7EFDB] px-3 py-1 font-switzer text-[11px] font-semibold leading-[15px] text-[#765318] shrink-0">
        Pending
      </span>
      <Link
        href={reviewUrl}
        className="flex items-center gap-3 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red transition-colors hover:bg-admin-panel"
      >
        Review photo
      </Link>
    </div>
  );
}