import { getAdminSettings } from '@/lib/adminSettings';
import SiteSettingsForm from '@/components/admin/siteSettingsForm';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const metadata = {
  title: 'Site settings | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function SettingsPage({ searchParams }) {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const params = await searchParams;
  const saved = params.saved === 'true';
  const settings = await getAdminSettings();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <SiteSettingsForm settings={settings} saved={saved} />
      </div>
    </main>
  );
}
