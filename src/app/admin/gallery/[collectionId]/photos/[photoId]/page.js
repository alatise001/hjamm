import Link from 'next/link';
import Image from 'next/image';

import { routes } from '@/routes';
import { getAdminCollection, getAdminPhoto } from '@/lib/adminGallery';
import PageHeader from '@/components/admin/pageHeader';
import SectionCard from '@/components/admin/sectionCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { collectionId, photoId } = await params;
  const photo = await getAdminPhoto(photoId);

  return {
    title: photo
      ? `Edit ${photo.title} | HJAMM Admin`
      : 'Photo not found',
  };
}

export default async function EditGalleryPhotoPage({ params }) {
  await requireUser();
  const { collectionId, photoId } = await params;
  const collection = await getAdminCollection(collectionId);
  const photo = await getAdminPhoto(photoId);

  if (!photo) {
    return <div>Photo not found</div>;
  }

  const position = collection?.photos
    ? collection.photos.findIndex((p) => p.id === photoId) + 1
    : 1;
  const totalPhotos = collection?.photoCount || collection?.photos?.length || 1;

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminManageGalleryCollection(collectionId)}
          className="inline-flex items-center gap-7 font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
        >
          <span>←</span>
          {collection?.title || 'Community gatherings'}
        </Link>

        <section className="mt-4 flex items-center gap-[9px]">
          <div className="flex flex-col gap-3 flex-1">
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              Edit photo · {collection?.title || 'Untitled'}
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Update the caption and position of a published photo.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="admin-outline"
              onClick={() => window.history.back()}
            >
              Cancel
            </Button>
            <Button type="button" variant="admin">
              Save changes
            </Button>
          </div>
        </section>

        <section className="mt-4 flex gap-15">
          <div className="min-w-0 flex-1 flex-col gap-13">
            <SectionCard className="p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Photo preview
              </h2>
              <div className="relative w-full h-[346px] overflow-hidden rounded-[6px]">
                {photo.imageUrl ? (
                  <Image
                    src={photo.imageUrl}
                    alt={photo.title}
                    fill
                    className="object-cover"
                    priority
                    sizes="100vw"
                  />
                ) : (
                  <div className="h-full w-full bg-admin-panel" />
                )}
              </div>
            </SectionCard>
          </div>

          <aside className="shrink-0 w-[350px]">
            <SectionCard className="p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Photo details
              </h2>
              <div className="flex flex-col gap-5">
                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Caption
                  </p>
                  <Input
                    defaultValue={photo.caption || ''}
                    placeholder="Caption"
                    className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-ink placeholder:text-admin-muted"
                  />
                </div>

                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Position
                  </p>
                  <div className="h-[38px] bg-white border border-admin-border rounded-[6px] flex items-center px-[10px] font-switzer text-[13px] text-admin-muted">
                    {position} of {totalPhotos}
                  </div>
                </div>

                <span className="flex items-center gap-7 font-switzer text-[13px] font-semibold leading-[18px] text-admin-red cursor-pointer">
                  Move photo to recently deleted
                </span>
              </div>
            </SectionCard>
          </aside>
        </section>
      </div>
    </main>
  );
}
