import { requestReset } from '@/lib/adminAuthActions';
import AdminAuthFlow from '@/components/admin/authFlow';

export const metadata = {
  title: 'Reset password | HJAMM Admin',
};

export default function AdminResetPasswordPage() {
  return <AdminAuthFlow mode="resetPassword" requestResetAction={requestReset} />;
}
