import AdminShell from '@/components/admin/adminShell';

export default async function AccessLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
