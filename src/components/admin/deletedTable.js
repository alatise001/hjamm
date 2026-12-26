'use client';

import Link from 'next/link';
import { Search } from 'lucide-react';

import { routes } from '@/routes';
import { formatDate } from '@/lib/date';
import { useQueryUpdater } from '@/components/admin/useQueryParams';
import Callout from '@/components/admin/callout';
import PaginationControls from '@/components/admin/paginationControls';
import SectionCard from '@/components/admin/sectionCard';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const TYPE_OPTIONS = [
  ['all', 'All content types'],
  ['Event', 'Events'],
  ['Gallery', 'Galleries'],
  ['Book', 'Books'],
  ['Ministry', 'Ministries'],
  ['Team member', 'Team members'],
  ['Testimonial', 'Testimonials'],
  ['Gallery photo', 'Gallery photos'],
];
const headerClass =
  'h-11 px-4 py-3 font-switzer text-[12px] font-semibold text-admin-ink';
const cellClass = 'h-[55px] px-4 py-2';

export default function DeletedTable({
  entries,
  total,
  pageCount,
  currentPage,
  search,
  type,
  params,
}) {
  const updateQuery = useQueryUpdater(params);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <InputGroup className="h-10 w-full flex-1 rounded-[7px] border border-admin-border bg-white px-3">
          <InputGroupAddon align="inline-start">
            <Search aria-hidden="true" className="size-4 text-admin-muted" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) =>
              updateQuery({ search: event.target.value, page: 1 })
            }
            placeholder="Search deleted content…"
            aria-label="Search deleted content"
            className="font-switzer text-[12px]"
          />
        </InputGroup>
        <Select
          value={type || 'all'}
          onValueChange={(value) =>
            updateQuery({ type: value === 'all' ? '' : value, page: 1 })
          }
        >
          <SelectTrigger className="h-10 w-full rounded-[7px] border border-admin-border bg-white px-[11px] font-switzer text-[13px] text-admin-ink sm:w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TYPE_OPTIONS.map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <SectionCard className="overflow-hidden py-0">
        <div className="overflow-x-auto">
          <Table className="table-fixed">
            <TableHeader className="bg-admin-panel">
              <TableRow className="hover:bg-admin-panel">
                <TableHead className={`${headerClass} w-[43%]`}>
                  Deleted item
                </TableHead>
                <TableHead className={`${headerClass} w-[16%]`}>Type</TableHead>
                <TableHead className={`${headerClass} w-[16%]`}>
                  Deleted on
                </TableHead>
                <TableHead className={`${headerClass} w-[15%]`}>
                  Time remaining
                </TableHead>
                <TableHead className={`${headerClass} w-[10%] text-right`}>
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-28 text-center font-switzer text-[12px] text-admin-muted"
                  >
                    No deleted records.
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
                        {entry.title}
                      </p>
                      <p className="font-switzer text-[11px] text-admin-muted">
                        {entry.typeLabel}
                      </p>
                    </TableCell>
                    <TableCell className={cellClass}>{entry.contentType}</TableCell>
                    <TableCell className={cellClass}>
                      {formatDate(entry.deletedAt)}
                    </TableCell>
                    <TableCell className={cellClass}>
                      {entry.timeRemaining}
                    </TableCell>
                    <TableCell className={`${cellClass} text-right`}>
                      <Link
                        href={routes.adminRestoreDeleted(
                          entry.id.replace(':', '~'),
                        )}
                        className="font-switzer text-[13px] font-semibold text-admin-red hover:underline"
                      >
                        Restore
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
        title="30-day recovery window"
        description="Deleted items stay here for 30 days. Archived events are listed separately under Events."
        icon="externalLink"
      />
    </section>
  );
}
