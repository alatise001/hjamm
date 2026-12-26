import { notFound } from 'next/navigation';

import MinistryDetail from '@/components/ministryDetail';
import { getPublicMinistry } from '@/lib/data/public/ministries';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const ministry = await getPublicMinistry(slug);
  return {
    title: ministry ? `${ministry.name} | HJAMM` : 'Ministry not found',
  };
}

export default async function MinistryDetailsPage({ params }) {
  const { slug } = await params;
  const ministry = await getPublicMinistry(slug);
  if (!ministry) notFound();
  return <MinistryDetail ministry={ministry} />;
}
