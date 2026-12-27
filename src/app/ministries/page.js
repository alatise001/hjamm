import MinistriesPageContent from '@/components/ministriesPage';
import { getPublicMinistries } from '@/lib/data/public/ministries';

export const dynamic = 'force-dynamic';

export default async function MinistriesPage() {
  const ministries = await getPublicMinistries();
  return <MinistriesPageContent ministries={ministries} />;
}
