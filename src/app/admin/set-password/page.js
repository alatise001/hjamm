import { setPassword } from '@/lib/adminAuthActions';
import AdminAuthFlow from '@/components/admin/authFlow';

export const metadata = {
  title: 'Set a new password | HJAMM Admin',
};

export default async function AdminSetPasswordPage({ searchParams }) {
  const params = await searchParams;
  return (
    <AdminAuthFlow
      mode="setPassword"
      setPasswordAction={setPassword}
      initialToken={params.token ?? ''}
      initialEmail={params.email ?? ''}
    />
  );
}
