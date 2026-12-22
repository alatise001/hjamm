import AdminAuthFlow from '@/components/admin/authFlow';
import { isDevAuthEnabled, safeAdminPath } from '@/lib/devAuth';

export const metadata = {
  title: 'Admin sign in | HJAMM',
};

export default async function AdminSignInPage({ searchParams }) {
  const params = await searchParams;
  const devNext = safeAdminPath(params.next) ?? '/admin/ministries';

  return (
    <AdminAuthFlow
      mode="signIn"
      devAuthEnabled={isDevAuthEnabled()}
      devNext={devNext}
    />
  );
}
