import AdminShell from '@/components/admin/adminShell';
import AdminDashboard from '@/components/admin/dashboard';
import DashboardError from '@/components/admin/dashboardError';
import { getAdminDashboardData } from '@/lib/adminDashboard';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Overview | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  let user;
  let data;

  try {
    user = await requireUser();
    data = await getAdminDashboardData();
  } catch (error) {
    if (error?.name !== 'AppError') {
      throw error;
    }

    return (
      <AdminShell submissionCount={0} user={null}>
        <DashboardError />
      </AdminShell>
    );
  }

  return (
    <AdminShell submissionCount={data.metrics.newSubmissions} user={user}>
      <AdminDashboard data={data} />
    </AdminShell>
  );
}
