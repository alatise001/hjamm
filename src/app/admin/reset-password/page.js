import { requestReset, resetPassword } from '@/lib/adminAuthActions';
import AdminAuthFlow from '@/components/admin/authFlow';

export const metadata = {
  title: 'Reset password | HJAMM Admin',
};

export default async function AdminResetPasswordPage({ searchParams }) {
  const params = await searchParams;
  if (params.token) {
    return (
      <AdminAuthFlow
        mode="setPassword"
        setPasswordAction={resetPassword}
        initialToken={params.token}
        initialEmail={params.email ?? ''}
      />
    );
  }

  return <AdminAuthFlow mode="resetPassword" requestResetAction={requestReset} />;
}
