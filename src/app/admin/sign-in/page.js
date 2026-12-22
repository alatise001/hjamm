import AdminAuthFlow from '@/components/admin/authFlow';

export const metadata = {
  title: 'Admin sign in | HJAMM',
};

export default async function AdminSignInPage({ searchParams }) {
  const params = await searchParams;
  const devNext = '/admin/ministries';

  return (
    <AdminAuthFlow
      mode="signIn"
      devAuthEnabled={false}
      devNext={devNext}
    />
  );
}
