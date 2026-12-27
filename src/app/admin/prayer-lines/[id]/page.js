import { notFound } from 'next/navigation';

import { getAdminPrayerLine } from '@/lib/adminPrayerLines';
import { updatePrayerLine } from '@/lib/adminPrayerLinesActions';
import PrayerLineForm from '../form';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Edit prayer line | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function EditPrayerLinePage({ params }) {
  await requireUser();
  const { id } = await params;
  const line = await getAdminPrayerLine(id);

  if (!line) {
    notFound();
  }

  const action = updatePrayerLine;

  return (
    <PrayerLineForm
      line={line}
      action={action}
      description={`Update how and when visitors join the ${line.name}.`}
      availabilityNote="Visitors can see the line's number and access code while the line is switched on."
    />
  );
}