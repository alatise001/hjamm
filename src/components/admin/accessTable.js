'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Search } from 'lucide-react';

import { routes } from '@/routes';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Callout from '@/components/admin/callout';
import PageHeader from '@/components/admin/pageHeader';
import PaginationControls from '@/components/admin/paginationControls';
import SectionCard from '@/components/admin/sectionCard';
import { useQueryUpdater } from '@/components/admin/useQueryParams';

const headerClass =
  'h-11 px-4 py-3 font-switzer text-[12px] font-semibold text-admin-ink';
const cellClass = 'h-[55px] px-4 py-2';

// Figma-aligned ADMIN-only users table and URL-driven filters.
export default function AccessTable({
  entries,
  total,
  totalCount,
  pageCount,
  currentPage,
  search,
  role,
  params,
}) {
  const router = useRouter();
  const updateQuery = useQueryUpdater(params);

  return (
    <>
      <PageHeader
        title="Access and roles"
        description="Manage authorised dashboard users and their permissions."
        action={
          <Button asChild variant="admin" size="sm">
            <Link href={routes.adminInviteUser}>
              <Plus aria-hidden="true" className="size-4" />
              Invite user
            </Link>
          </Button>
        }
      />

      <section className="mt-5 flex flex-col gap-4">
        <Tabs
          value="users"
          onValueChange={(value) => {
            if (value === 'permissions') {
              router.push(routes.adminRolePermissions);
            }
          }}
        >
          <TabsList className="flex h-auto gap-3 bg-transparent p-0">
            <TabsTrigger
              value="users"
              className="rounded-[6px] px-3 py-2 font-switzer text-[12px] font-semibold data-[state=active]:bg-admin-panel-active data-[state=active]:text-admin-red-dark"
            >
              Users · {total} of {totalCount}
            </TabsTrigger>
            <TabsTrigger
              value="permissions"
              className="rounded-[6px] px-3 py-2 font-switzer text-[12px] font-semibold text-admin-muted"
            >
              Role permissions
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <section className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <InputGroup className="h-10 w-full flex-1 rounded-[7px] border border-admin-border bg-white px-3">
            <InputGroupAddon align="inline-start">
              <Search aria-hidden="true" className="size-4 text-admin-muted" />
            </InputGroupAddon>
            <InputGroupInput
              value={search}
              onChange={(event) =>
                updateQuery({ search: event.target.value, page: 1 })
              }
              placeholder="Search users…"
              aria-label="Search users"
              className="font-switzer text-[12px] placeholder:text-admin-muted"
            />
          </InputGroup>
          <Select
            value={role || 'all'}
            onValueChange={(value) =>
              updateQuery({ role: value === 'all' ? '' : value, page: 1 })
            }
          >
            <SelectTrigger className="h-10 w-full rounded-[7px] border border-admin-border bg-white px-[11px] font-switzer text-[13px] text-admin-ink sm:w-[170px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All roles</SelectItem>
              <SelectItem value="ADMIN">Admin</SelectItem>
              <SelectItem value="EDITOR">Editor</SelectItem>
            </SelectContent>
          </Select>
        </section>

        <SectionCard className="overflow-hidden py-0">
          <div className="overflow-x-auto">
            <Table className="table-fixed">
              <TableHeader className="bg-admin-panel">
                <TableRow className="hover:bg-admin-panel">
                  <TableHead className={`${headerClass} w-[43%]`}>User</TableHead>
                  <TableHead className={`${headerClass} w-[18%]`}>Role</TableHead>
                  <TableHead className={`${headerClass} w-[18%]`}>Status</TableHead>
                  <TableHead className={`${headerClass} w-[21%] text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="h-28 text-center font-switzer text-[12px] text-admin-muted"
                    >
                      No users found.
                    </TableCell>
                  </TableRow>
                ) : (
                  entries.map((entry) => (
                    <TableRow
                      key={entry.id}
                      className="border-b border-admin-border last:border-0"
                    >
                      <TableCell className={cellClass}>
                        <p className="font-switzer text-[13px] font-semibold text-admin-ink">
                          {entry.name}
                        </p>
                        <p className="font-switzer text-[11px] leading-[15px] text-admin-muted">
                          {entry.email}
                        </p>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <RoleBadge role={entry.role} />
                      </TableCell>
                      <TableCell className={cellClass}>
                        <Badge
                          variant="outline"
                          className={`rounded-full border-transparent px-2.5 py-0.5 font-switzer text-[11px] font-semibold ${
                            entry.isActive
                              ? 'bg-admin-success-bg text-admin-success-text'
                              : 'bg-admin-draft-bg text-admin-draft-text'
                          }`}
                        >
                          {entry.isActive ? 'Active' : 'Pending'}
                        </Badge>
                      </TableCell>
                      <TableCell className={`${cellClass} text-right`}>
                        <Link
                          href={routes.adminManageDashboardUser(entry.id)}
                          className="font-switzer text-[13px] font-semibold text-admin-red hover:underline"
                        >
                          Manage
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
          {total > 0 && (
            <PaginationControls
              params={params}
              currentPage={currentPage}
              total={total}
              pageCount={pageCount}
            />
          )}
        </SectionCard>

        <Callout
          title="Role permissions"
          description="Admins manage content, private submissions, users and settings. Editors manage website content only."
          icon="lock"
        />
      </section>
    </>
  );
}

function RoleBadge({ role }) {
  return (
    <Badge
      variant="outline"
      className={`rounded-full border-transparent px-2.5 py-0.5 font-switzer text-[11px] font-semibold ${
        role === 'ADMIN'
          ? 'bg-admin-panel-active text-admin-red-dark'
          : 'bg-admin-panel text-admin-muted'
      }`}
    >
      {role === 'ADMIN' ? 'Admin' : 'Editor'}
    </Badge>
  );
}
