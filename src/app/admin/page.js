import AdminShell from '@/components/admin/adminShell';
import AdminDashboard from '@/components/admin/dashboard';
import DashboardError from '@/components/admin/dashboardError';
import { getAdminDashboardData } from '@/lib/adminDashboard';

export const metadata = {
  title: 'Overview | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  let data;

  try {
    data = await getAdminDashboardData();
  } catch (error) {
    console.error('Unable to load the admin dashboard', error);

    return (
      <AdminShell submissionCount={0}>
        <DashboardError />
      </AdminShell>
    );
  }

  return (
    <AdminShell submissionCount={data.metrics.newSubmissions}>
      <AdminDashboard data={data} />
    </AdminShell>
  );
}
