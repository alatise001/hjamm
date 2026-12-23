import InviteUserForm from '@/components/admin/inviteUserForm';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const metadata = {
  title: 'Invite dashboard user | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function InviteUserPage() {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  return <InviteUserForm />;
}
