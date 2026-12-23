import Link from 'next/link';

import { routes } from '@/routes';
import { getAdminCollection } from '@/lib/adminGallery';
import SectionCard from '@/components/admin/sectionCard';
import PhotoCard from '@/components/admin/photoCard';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button'
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const collection = await getAdminCollection(id);

  return {
    title: collection
      ? `${collection.title} | HJAMM Admin`
      : 'Collection not found',
  };
}

export default async function ManageGalleryCollectionPage({ params }) {
  await requireUser();
  const { id } = await params;
  const collection = await getAdminCollection(id);

  if (!collection) {
    return <div>Collection not found</div>;
  }

  const photos = collection.photos || [];

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminGallery}
          className="inline-flex items-center gap-7 font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
        >
          <span>←</span>
          Gallery
        </Link>

        <section className="mt-4 flex items-center gap-[9px]">
          <div className="flex flex-col gap-3 flex-1">
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              {collection.title}
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Manage the collection details, captions, photo order, and visibility.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button type="button" variant="admin-outline">
              Bulk upload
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
                Photos
              </h2>
              <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                {photos.length} of {collection.photoCount || photos.length} photos shown. Change a photo&apos;s position from Edit photo.
              </p>
              <div className="flex flex-col gap-7">
                {photos.slice(0, 3).map((photo, index) => (
                  <PhotoCard key={photo.id} photo={photo} position={index + 1} />
                ))}
              </div>
            </SectionCard>

            <SectionCard className="p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Collection details
              </h2>
              <div className="flex flex-col gap-5">
                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Collection name *
                  </p>
                  <Input
                    defaultValue={collection.title}
                    placeholder="Collection name"
                    required
                    className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-ink placeholder:text-admin-muted"
                  />
                </div>

                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Description
                  </p>
                  <Textarea
                    defaultValue={collection.description || 'A look at recent ministry gatherings.'}
                    placeholder="Description"
                    rows={3}
                    className="h-[90px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-ink placeholder:text-admin-muted resize-none"
                  />
                </div>
              </div>
            </SectionCard>
          </div>

          <aside className="shrink-0 w-[312px]">
            <SectionCard className="p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Publication
              </h2>
              <div className="flex flex-col gap-5">
                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Visibility
                  </p>
                  <Select defaultValue={collection.isPublished ? 'published' : 'draft'}>
                    <SelectTrigger
                      className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-muted"
                    >
                      <SelectValue placeholder="Select visibility" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                      <SelectItem value="published" className="text-admin-ink">
                        Published
                      </SelectItem>
                      <SelectItem value="draft" className="text-admin-ink">
                        Draft
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Display order
                  </p>
                  <Input
                    type="number"
                    defaultValue={collection.sortOrder || 1}
                    min={1}
                    className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-ink placeholder:text-admin-muted"
                  />
                </div>
              </div>
            </SectionCard>

            <div className="flex flex-col gap-4 px-[11px] py-[11px] bg-admin-panel rounded-[7px] border border-admin-border">
              <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red-dark">
                Removing photos
              </p>
              <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                Deleted photos stay recoverable for 30 days.
              </p>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}



