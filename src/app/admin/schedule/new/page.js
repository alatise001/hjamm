import LiturgicalScheduleNewForm from '@/components/admin/liturgicalScheduleNewForm';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Add session | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function NewLiturgicalSessionPage() {
  await requireUser();
  return <LiturgicalScheduleNewForm />;
}
