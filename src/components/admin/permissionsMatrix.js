import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import SectionCard from '@/components/admin/sectionCard';

const PERMISSIONS = [
  ['Create and edit website content', true, true],
  ['Publish and manage website content', true, true],
  ['Review and export private submissions', true, false],
  ['Manage dashboard users and roles', true, false],
  ['Change site-wide settings', true, false],
];

export default function PermissionsMatrix() {
  return (
    <SectionCard className="overflow-hidden p-[15px_17px]">
      <h2 className="mb-3 font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
        Permissions matrix
      </h2>
      <div className="overflow-hidden rounded-[6px] border border-admin-border">
        <Table className="table-fixed">
          <TableHeader className="bg-admin-panel">
            <TableRow className="hover:bg-admin-panel">
              <TableHead className="h-11 w-[60%] px-3 py-2 font-switzer text-[12px] font-semibold text-admin-ink">
                Permission
              </TableHead>
              <TableHead className="h-11 w-[20%] px-3 py-2 font-switzer text-[12px] font-semibold text-admin-ink">
                Admin
              </TableHead>
              <TableHead className="h-11 w-[20%] px-3 py-2 font-switzer text-[12px] font-semibold text-admin-ink">
                Editor
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PERMISSIONS.map(([permission, admin, editor]) => (
              <TableRow
                key={permission}
                className="border-b border-admin-border last:border-0"
              >
                <TableCell className="h-[49px] px-3 py-2 font-switzer text-[13px] text-admin-ink">
                  {permission}
                </TableCell>
                <TableCell className="h-[49px] px-3 py-2">
                  <PermissionStatus allowed={admin} />
                </TableCell>
                <TableCell className="h-[49px] px-3 py-2">
                  <PermissionStatus allowed={editor} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </SectionCard>
  );
}

function PermissionStatus({ allowed }) {
  return allowed ? (
    <Badge
      variant="outline"
      className="rounded-full border-transparent bg-admin-success-bg px-2.5 py-0.5 font-switzer text-[11px] font-semibold text-admin-success-text"
    >
      Allowed
    </Badge>
  ) : (
    <span className="font-switzer text-[12px] text-admin-muted">
      Not allowed
    </span>
  );
}
