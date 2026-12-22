import { createPrayerLine } from '@/lib/adminPrayerLinesActions';
import PrayerLineForm from '../form';

export const metadata = {
  title: 'Add prayer line | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default function AddPrayerLinePage() {
  return <PrayerLineForm action={createPrayerLine} />;
}