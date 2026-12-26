import BulkUploadGalleryPage from './BulkUploadGalleryPage.client';
import { getAdminCollections } from '@/lib/adminGallery';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function BulkUploadGalleryPageServer({ searchParams }) {
  await requireUser();
  const params = await searchParams;
  const collections = await getAdminCollections({ simple: true });
  return (
    <BulkUploadGalleryPage
      collections={collections}
      initialCollection={params.collection || ''}
    />
  );
}
