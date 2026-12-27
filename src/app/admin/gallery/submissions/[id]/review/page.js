import Link from 'next/link';

import { routes } from '@/routes';
import { getSubmittedPhoto, getAdminCollections } from '@/lib/adminGallery';
import { requireUser } from '@/lib/auth';
import GalleryModerationForm from '@/components/admin/galleryModerationForm';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const photo = await getSubmittedPhoto(id);

  return {
    title: photo ? `Review: ${photo.caption} | HJAMM Admin` : 'Review submitted photo | HJAMM Admin',
  };
}

export default async function ReviewSubmittedPhotoPage({ params }) {
  await requireUser();
  const { id } = await params;
  const photo = await getSubmittedPhoto(id);
  const collections = await getAdminCollections({ simple: true });

  if (!photo) {
    return (
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1020px]">
          <Link
            href={routes.adminGallery}
            className="flex items-center gap-7 text-admin-red font-switzer text-[13px] font-semibold leading-[18px] mb-6"
          >
            ← Submitted photos
          </Link>
          <div className="text-center py-12">
            <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink mb-3">
              Photo not found
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              This submission no longer exists or has already been reviewed.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return <GalleryModerationForm photo={photo} collections={collections} />;
}