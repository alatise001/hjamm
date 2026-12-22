import AdminShell from '@/components/admin/adminShell';

export default async function TeamLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}