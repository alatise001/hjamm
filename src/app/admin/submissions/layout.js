import AdminShell from '@/components/admin/adminShell';
import { getNewSubmissionsCount } from '@/lib/adminSubmissions';
import { requireUser } from '@/lib/auth';

export default async function SubmissionsLayout({ children }) {
  const submissionCount = await getNewSubmissionsCount();
  const user = await requireUser();
  return <AdminShell submissionCount={submissionCount} user={user}>{children}</AdminShell>;
}
