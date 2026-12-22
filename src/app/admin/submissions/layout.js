import AdminShell from '@/components/admin/adminShell';
import { getNewSubmissionsCount } from '@/lib/adminSubmissions';

export default async function SubmissionsLayout({ children }) {
  const submissionCount = await getNewSubmissionsCount();

  return <AdminShell submissionCount={submissionCount}>{children}</AdminShell>;
}
