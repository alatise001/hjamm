import LiturgicalScheduleNewForm from '@/components/admin/liturgicalScheduleNewForm';

export const metadata = {
  title: 'Add session | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default function NewLiturgicalSessionPage() {
  return <LiturgicalScheduleNewForm />;
}
