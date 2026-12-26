import { notFound } from 'next/navigation';

import GalleryPhotoForm from '@/components/admin/galleryPhotoForm';
import { getAdminCollection, getAdminPhoto } from '@/lib/adminGallery';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id, photoId } = await params;
  const collectionId = id;
  const photo = await getAdminPhoto(photoId);

  return {
    title: photo
      ? `Edit ${photo.title} | HJAMM Admin`
      : 'Photo not found',
  };
}

export default async function EditGalleryPhotoPage({ params }) {
  await requireUser();
  const { id, photoId } = await params;
  const collectionId = id;
  const collection = await getAdminCollection(collectionId);
  const photo = await getAdminPhoto(photoId);

  if (!collection || !photo || String(photo.collectionId) !== collectionId) notFound();

  const position = collection?.photos
    ? collection.photos.findIndex((p) => p.id === photoId) + 1
    : 1;
  return <GalleryPhotoForm collection={collection} photo={photo} position={position} />;
}
