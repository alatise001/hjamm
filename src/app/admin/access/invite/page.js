import InviteUserForm from '@/components/admin/inviteUserForm';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';
import { getAdminUsers } from '@/lib/adminAccess';

export const metadata = {
  title: 'Invite dashboard user | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function InviteUserPage() {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const { totalCount } = await getAdminUsers({ limit: 1 });
  return <InviteUserForm userCount={totalCount} />;
}
