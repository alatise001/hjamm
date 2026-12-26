import { signIn } from '@/lib/adminAuthActions';
import AdminAuthFlow from '@/components/admin/authFlow';

export const metadata = {
  title: 'Admin sign in | HJAMM',
};

export default async function AdminSignInPage() {
  return (
    <AdminAuthFlow
      mode="signIn"
      signInAction={signIn}
    />
  );
}
