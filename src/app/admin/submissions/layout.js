import AdminShell from '@/components/admin/adminShell';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { getNewSubmissionsCount } from '@/lib/adminSubmissions';
import { requireRole } from '@/lib/auth';

export default async function SubmissionsLayout({ children }) {
  const user = await requireRole('ADMIN')();
  if (user?.denied) return <AdminAccessDenied />;
  const submissionCount = await getNewSubmissionsCount();
  return <AdminShell submissionCount={submissionCount} user={user}>{children}</AdminShell>;
}
