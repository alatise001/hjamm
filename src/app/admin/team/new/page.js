import AddTeamForm from './form';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Add profile | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function NewTeamPage() {
  await requireUser();
  return <AddTeamForm />;
}