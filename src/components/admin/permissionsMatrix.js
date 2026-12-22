import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const PERMISSIONS = [
  {
    permission: 'Create and edit website content',
    admin: 'Allowed',
    editor: 'Allowed',
  },
  {
    permission: 'Publish and manage website content',
    admin: 'Allowed',
    editor: 'Allowed',
  },
  {
    permission: 'Review and export private submissions',
    admin: 'Allowed',
    editor: 'Not allowed',
  },
  {
    permission: 'Manage dashboard users and roles',
    admin: 'Allowed',
    editor: 'Not allowed',
  },
  {
    permission: 'Change site-wide settings',
    admin: 'Allowed',
    editor: 'Not allowed',
  },
];

function StatusBadge({ status }) {
  if (status === 'Allowed') {
    return (
      <span
        className="inline-flex items-center rounded-full px-[8px] py-[3px] font-switzer text-[11px] font-semibold leading-[15px] bg-[#E5F1E9] text-[#225943]"
      >
        Allowed
      </span>
    );
  }

  return (
    <span className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
      Not allowed
    </span>
  );
}

export default function PermissionsMatrix() {
  return (
    <section className="rounded-[9px] border border-admin-border bg-white p-[15px_17px]">
      <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink mb-[12px]">
        Permissions matrix
      </h2>

      <Table>
        <TableHeader className="bg-[#F5F1ED]">
          <TableRow className="rounded-[6px] overflow-hidden">
            <TableHead
              className="px-[9px] py-2 font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink border-0"
            >
              Permission
            </TableHead>
            <TableHead
              className="w-[175px] shrink-0 px-[9px] py-2 font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink border-0"
            >
              Admin
            </TableHead>
            <TableHead
              className="w-[175px] shrink-0 px-[9px] py-2 font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink border-0"
            >
              Editor
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {PERMISSIONS.map((perm, index) => (
            <TableRow
              key={perm.permission}
              className="border-b border-[#E8E3DD] hover:none last:border-0"
            >
              <TableCell
                className="px-[9px] py-2 font-switzer text-[13px] leading-[18px] text-admin-ink border-0"
              >
                {perm.permission}
              </TableCell>
              <TableCell
                className="w-[175px] shrink-0 px-[9px] py-2 border-0"
              >
                <StatusBadge status={perm.admin} />
              </TableCell>
              <TableCell
                className="w-[175px] shrink-0 px-[9px] py-2 border-0"
              >
                <StatusBadge status={perm.editor} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </section>
  );
}
