import AdminAuthFlow from '@/components/admin/authFlow';

export const metadata = {
  title: 'Admin sign in | HJAMM',
};

export default function AdminSignInPage() {
  return <AdminAuthFlow mode="signIn" />;
}
