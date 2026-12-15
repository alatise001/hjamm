import AdminAuthFlow from '@/components/admin/authFlow';

export const metadata = {
  title: 'Set a new password | HJAMM Admin',
};

export default function AdminSetPasswordPage() {
  return <AdminAuthFlow mode="setPassword" />;
}
