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
  const user = await requireUser();

  let data;

  try {
    data = await getAdminDashboardData();
  } catch (error) {
    console.error('Unable to load the admin dashboard', error);

    return (
      <AdminShell submissionCount={0} user={user}>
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
