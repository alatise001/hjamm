import { notFound } from 'next/navigation';

import { getAdminUserById } from '@/lib/adminAccess';
import DashboardUserForm from '@/components/admin/dashboardUserForm';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ManageDashboardUserPage({ params }) {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const { id } = await params;
  const profile = await getAdminUserById(id);

  if (!profile) notFound();

  return <DashboardUserForm profile={profile} />;
}
