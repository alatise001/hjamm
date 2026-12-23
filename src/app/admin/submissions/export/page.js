import Link from 'next/link';
import { routes } from '@/routes';
import { requireRole } from '@/lib/auth';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import ExportSubmissionsForm from './ExportSubmissionsForm';

export const dynamic = 'force-dynamic';

export default async function ExportSubmissionsPage() {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;

  return <ExportSubmissionsForm />;
}
