import { routes } from '@/routes';
import { requireUser } from '@/lib/auth';
import NewGalleryCollectionForm from './NewGalleryCollectionForm';

export const dynamic = 'force-dynamic';

export default async function NewGalleryCollectionPage() {
  await requireUser();

  return <NewGalleryCollectionForm />;
}
