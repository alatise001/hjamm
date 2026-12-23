import { createPrayerLine } from '@/lib/adminPrayerLinesActions';
import PrayerLineForm from '../form';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Add prayer line | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function AddPrayerLinePage() {
  await requireUser();
  return <PrayerLineForm action={createPrayerLine} />;
}