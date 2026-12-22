import AdminShell from '@/components/admin/adminShell';

export default async function BooksLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
