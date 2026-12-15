import AdminAuthFlow from '@/components/admin/authFlow';

export const metadata = {
  title: 'Check your email | HJAMM Admin',
};

export default function AdminCheckEmailPage() {
  return <AdminAuthFlow mode="checkEmail" />;
}
