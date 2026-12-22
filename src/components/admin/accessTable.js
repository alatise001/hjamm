'use client';

import Link from 'next/link';
import { Plus, Search, Lock } from 'lucide-react';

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
import { Input } from '@/components/ui/input';
import { useQueryUpdater } from '@/components/admin/useQueryParams';
import PageHeader from '@/components/admin/pageHeader';
import SectionCard from '@/components/admin/sectionCard';
import PaginationControls from '@/components/admin/paginationControls';

function RoleBadge({ role }) {
  const styles =
    role === 'ADMIN'
      ? 'bg-[#F6EAE7] text-[#722F2F]'
      : 'bg-[#F5F1ED] text-[#4B5563]';
  const label = role === 'ADMIN' ? 'Admin' : 'Editor';

  return (
    <span
      className={`inline-flex items-center rounded-full px-[8px] py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${styles}`}
    >
      {label}
    </span>
  );
}

function StatusBadge({ isActive }) {
  const styles = isActive
    ? 'bg-[#E5F1E9] text-[#225943]'
    : 'bg-[#F7EFDB] text-[#765318]';
  const label = isActive ? 'Active' : 'Pending';

  return (
    <span
      className={`inline-flex items-center rounded-full px-[8px] py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${styles}`}
    >
      {label}
    </span>
  );
}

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
  const updateQuery = useQueryUpdater(params);

  return (
    <>
      <PageHeader
        title="Access and roles"
        description="Manage authorised dashboard users and their permissions."
        action={
          <Link
            href={routes.adminAccess}
            className="flex items-center gap-[7px] rounded-[7px] bg-admin-red px-[11px] py-[8px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
          >
            <Plus aria-hidden="true" className="size-4" />
            Invite user
          </Link>
        }
      />

      <section className="flex flex-col gap-6">
        <Tabs
          value="users"
          onValueChange={(value) => updateQuery({ tab: value })}
        >
          <TabsList className="flex h-auto flex-row gap-3 bg-transparent p-0 rounded-none">
            <TabsTrigger
              value="users"
              className="rounded-[6px] px-[11px] py-[7px] font-switzer text-[12px] font-semibold leading-[17px] transition-colors text-[#4B5563] data-[state=active]:bg-[#F6EAE7] data-[state=active]:text-[#722F2F]"
            >
              Users · {total} of {totalCount}
            </TabsTrigger>
            <TabsTrigger
              value="permissions"
              className="rounded-[6px] px-[11px] py-[7px] font-switzer text-[12px] font-semibold leading-[17px] transition-colors text-[#4B5563] data-[state=active]:bg-[#F6EAE7] data-[state=active]:text-[#722F2F]"
            >
              Role permissions
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <section className="flex w-full items-center gap-8">
          <InputGroup className="flex h-auto w-full items-center gap-8 rounded-[7px] border border-admin-border bg-white px-[12px] py-[9px]">
            <Search aria-hidden="true" className="size-4" />
            <InputGroupInput
              value={search}
              onChange={(event) => updateQuery({ search: event.target.value })}
              placeholder="Search users…"
              aria-label="Search users"
              className="h-auto flex-1 border-0 bg-transparent px-0 py-0 text-[#2C2C2C] placeholder:text-[#4B5563] focus-visible:ring-0"
            />
          </InputGroup>

          <Select
            value={role || 'all'}
            onValueChange={(value) => updateQuery({ role: value })}
          >
            <SelectTrigger className="flex h-auto w-[150px] items-center gap-9 rounded-[7px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C] data-[state=open]:ring-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
              <SelectItem value="all" className="text-[#2C2C2C]">
                All roles
              </SelectItem>
              <SelectItem value="ADMIN" className="text-[#2C2C2C]">
                Admin
              </SelectItem>
              <SelectItem value="EDITOR" className="text-[#2C2C2C]">
                Editor
              </SelectItem>
            </SelectContent>
          </Select>
        </section>

        <SectionCard>
          <div className="overflow-hidden rounded-[9px] border border-admin-border bg-white">
            <Table>
              <TableHeader className="bg-[#F5F1ED]">
                <TableRow className=" flex justify-between">
                  <TableHead className="px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563] text-left">
                    User
                  </TableHead>
                  <TableHead className="px-4 py-[11px]  font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563] text-left">
                    Role
                  </TableHead>
                  <TableHead className="px-4 py-[11px]  font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563] text-left ">
                    Status
                  </TableHead>
                  <TableHead className="px-4 py-[11px]  font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563] text-left">
                    Record actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              {entries.length === 0 ? (
                <TableBody>
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="px-[16px] py-[12px] text-center"
                    >
                      <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                        No users found
                      </p>
                    </TableCell>
                  </TableRow>
                </TableBody>
              ) : (
                <TableBody>
                  {entries.flatMap((entry, index) => [
                    <TableRow key={entry.id}>
                      <TableCell className="px-[16px] py-[12px]">
                        <div className="flex min-w-0 flex-col gap-2">
                          <p className="truncate font-switzer text-[12px] font-semibold leading-[17px] text-[#8B3A3A]">
                            {entry.name}
                          </p>
                          <p className="truncate font-switzer text-[11px] leading-[15px] text-[#4B5563]">
                            {entry.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-[16px] py-[12px] w-[130px]">
                        <RoleBadge role={entry.role} />
                      </TableCell>
                      <TableCell className="px-[16px] py-[12px] w-[75px]">
                        <StatusBadge isActive={entry.isActive} />
                      </TableCell>
                      <TableCell className="px-[16px] py-[12px]">
                        <Link
                          href={routes.adminManageDashboardUser(entry.id)}
                          className="font-switzer text-[13px] font-semibold leading-[18px] text-[#8B3A3A] hover:underline"
                        >
                          Manage
                        </Link>
                      </TableCell>
                    </TableRow>,
                    index !== entries.length - 1 && (
                      <TableRow key={`divider-${entry.id}`}>
                        <TableCell
                          colSpan={4}
                          className="h-px bg-[#E8E3DD] p-0"
                        />
                      </TableRow>
                    ),
                  ])}
                </TableBody>
              )}
            </Table>
          </div>
          {total > 0 && (
            <div className="flex items-center justify-between gap-8 px-[15px] py-[8px]">
              <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                Showing {total} record{total === 1 ? '' : 's'}
              </p>
              <div className="flex items-center gap-8">
                <PaginationControls
                  params={params}
                  currentPage={currentPage}
                  total={total}
                  pageCount={pageCount}
                />
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard className="p-[11px_13px]">
          <div className="flex items-center gap-[10px] rounded-[8px] bg-[#F5F1ED] px-[13px] py-[11px]">
            <Lock
              aria-hidden="true"
              className="size-4 shrink-0 text-[#722F2F]"
            />
            <div className="flex flex-col gap-2">
              <p className="font-switzer text-[12px] font-semibold leading-[17px] text-[#722F2F]">
                Role permissions
              </p>
              <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                Admins manage content, private submissions, users and settings.
                Editors manage website content only.
              </p>
            </div>
          </div>
        </SectionCard>
      </section>
    </>
  );
}
