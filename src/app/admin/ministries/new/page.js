export const metadata = {
  title: 'Add ministry | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

import AddMinistryForm from './form';
import { requireUser } from '@/lib/auth';

export default async function NewMinistryPage() {
  await requireUser();
  return <AddMinistryForm />;
}
