import { notFound } from 'next/navigation';

import GalleryCollectionForm from '@/components/admin/galleryCollectionForm';
import { getAdminCollection } from '@/lib/adminGallery';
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

  if (!collection) notFound();
  return <GalleryCollectionForm collection={collection} />;
}



