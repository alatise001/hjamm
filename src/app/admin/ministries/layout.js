import AdminShell from '@/components/admin/adminShell';
import { requireUser } from '@/lib/auth';

export default async function MinistriesLayout({ children }) {
  const user = await requireUser();
  return <AdminShell user={user}>{children}</AdminShell>;
}