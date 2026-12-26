import Link from 'next/link';
import { Plus, Upload } from 'lucide-react';

import { routes } from '@/routes';
import {
  getAdminCollections,
  getPendingPhotos,
  getPendingPhotosCount,
} from '@/lib/adminGallery';
import PageHeader from '@/components/admin/pageHeader';
import SectionCard from '@/components/admin/sectionCard';
import GalleryTabs from '@/components/admin/galleryTabs';
import GalleryControls from '@/components/admin/galleryControls';
import CollectionCard from '@/components/admin/collectionCard';
import SubmittedPhotoCard from '@/components/admin/submittedPhotoCard';
import EmptyState from '@/components/admin/emptyState';
import Callout from '@/components/admin/callout';
import { Button } from '@/components/ui/button';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Gallery | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function GalleryPage({ searchParams }) {
  await requireUser();
  const params = await searchParams;
  const tab = params.tab === 'submitted' ? 'submitted' : 'collections';
  const search = params.search ?? '';
  const sort =
    params.sort === 'oldest' || params.sort === 'name' ? params.sort : 'recent';

  const collections = await getAdminCollections({ search, sort });
  const pendingPhotos = tab === 'submitted' ? await getPendingPhotos() : [];
  const pendingCount = await getPendingPhotosCount();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px] gap-4 flex flex-col">
        <PageHeader
          title="Gallery"
          description="Organise public collections and review photos submitted by visitors."
          action={
            <Link href={`${routes.adminGallery}/new`}>
              <Button
                variant="admin"
                className="flex items-center capitalize gap-2 h-[36px] md:h-[36px]"
              >
                <Plus aria-hidden="true" className="size-4" />
                New collection
              </Button>
            </Link>
          }
        />

        <GalleryTabs activeTab={tab} pendingCount={pendingCount} />

        <GalleryControls search={search} sort={sort} />

        <SectionCard className="overflow-hidden p-0">
          {tab === 'collections' ? (
            collections.length > 0 ? (
              <div className="grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-3">
                {collections.map((collection) => (
                  <CollectionCard key={collection.id} collection={collection} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No collections yet"
                description="Create your first collection to start organising photos."
              />
            )
          ) : (
            <div className="divide-y divide-admin-border">
              {pendingPhotos.length > 0 ? (
                pendingPhotos.map((photo) => (
                  <SubmittedPhotoCard key={photo.id} photo={photo} />
                ))
              ) : (
                <EmptyState
                  title="No photos pending review"
                  description="Submitted photos will appear here when visitors upload them."
                />
              )}
            </div>
          )}
        </SectionCard>

        {tab === 'collections' && (
          <Callout
            icon="externalLink"
            title="Review submitted photos"
            description="Public uploads stay hidden until approved. Reject photos that should not appear in the gallery."
          />
        )}
      </div>
    </main>
  );
}
