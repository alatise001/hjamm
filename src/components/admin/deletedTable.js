'use client';

import Link from 'next/link';
import { Search, ChevronDown, ExternalLink } from 'lucide-react';

import { routes } from '@/routes';
import PaginationControls from '@/components/admin/paginationControls';
import { useQueryUpdater } from '@/components/admin/useQueryParams';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import SectionCard from '@/components/admin/sectionCard';
import { InputGroup, InputGroupInput } from '../ui/input-group';

const TYPE_OPTIONS = [
  { value: '', label: 'All content types' },
  { value: 'Event', label: 'Events' },
  { value: 'Gallery', label: 'Galleries' },
  { value: 'Book', label: 'Books' },
  { value: 'Ministry', label: 'Ministries' },
  { value: 'Team member', label: 'Team members' },
  { value: 'Testimonial', label: 'Testimonials' },
  { value: 'Gallery photo', label: 'Gallery photos' },
];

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
    <section className="flex flex-col gap-6">
      <section className="flex w-full items-center gap-8">
        <InputGroup className="flex h-auto w-full items-center gap-8 rounded-[7px] border border-admin-border bg-white px-[12px] py-[9px]">
          <Search aria-hidden="true" className="size-4" />
          <InputGroupInput
            value={search}
            onChange={(event) => updateQuery({ search: event.target.value })}
            placeholder="Search deleted content…"
            aria-label="Search deleted content"
            className="h-auto flex-1 text-left bg-transparent px-0 py-0 text-[#2C2C2C] placeholder:text-[#4B5563] focus-visible:ring-0"
          />
        </InputGroup>

        <Select
          value={type || 'all'}
          onValueChange={(value) => updateQuery({ type: value })}
        >
          <SelectTrigger className="flex h-auto w-[250px] items-center gap-9 rounded-[7px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C] data-[state=open]:ring-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
            {TYPE_OPTIONS.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value === '' ? 'all' : option.value}
                className="text-[#2C2C2C]"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </section>

      <SectionCard>
        <div className="overflow-hidden rounded-[9px] border border-admin-border bg-white">
          <Table>
            <TableHeader className="bg-[#F5F1ED]">
              <TableRow>
                <TableHead className="px-[16px] py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563] border-0">
                  Deleted item
                </TableHead>
                <TableHead className="w-[138px] shrink-0 px-[16px] py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563] border-0">
                  Type
                </TableHead>
                <TableHead className="w-[139px] shrink-0 px-[16px] py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563] border-0">
                  Deleted on
                </TableHead>
                <TableHead className="w-[125px] shrink-0 px-[16px] py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563] border-0">
                  Time remaining
                </TableHead>
                <TableHead className="w-[78px] shrink-0 px-[16px] py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563] border-0">
                  Record actions
                </TableHead>
              </TableRow>
            </TableHeader>
            {entries.length === 0 ? (
              <TableBody>
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="px-[16px] py-[12px] text-center"
                  >
                    <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                      No deleted records
                    </p>
                  </TableCell>
                </TableRow>
              </TableBody>
            ) : (
              <TableBody>
                {entries.flatMap((entry, index) => [
                  <TableRow key={entry.id}>
                    <TableCell className="px-[16px] py-[12px] border-0">
                      <div className="flex min-w-0 flex-col gap-2">
                        <p className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C]">
                          {entry.title}
                        </p>
                        <p className="truncate font-switzer text-[11px] leading-[15px] text-[#4B5563]">
                          {entry.typeLabel}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="w-[138px] shrink-0 px-[16px] py-[12px] border-0 font-switzer text-[13px] leading-[18px] text-[#2C2C2C]">
                      {entry.contentType}
                    </TableCell>
                    <TableCell className="w-[139px] shrink-0 px-[16px] py-[12px] border-0 font-switzer text-[13px] leading-[18px] text-[#2C2C2C]">
                      {entry.deletedOn}
                    </TableCell>
                    <TableCell className="w-[125px] shrink-0 px-[16px] py-[12px] border-0 font-switzer text-[13px] leading-[18px] text-[#2C2C2C]">
                      {entry.timeRemaining}
                    </TableCell>
                    <TableCell className="w-[78px] shrink-0 px-[16px] py-[12px] border-0">
                      <Link
                        href={routes.adminRestoreDeleted(entry.id)}
                        className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:underline"
                      >
                        Restore
                      </Link>
                    </TableCell>
                  </TableRow>,
                  index !== entries.length - 1 && (
                    <TableRow key={`divider-${entry.id}`}>
                      <TableCell
                        colSpan={5}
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
              Recently deleted records
            </p>
            <PaginationControls
              params={params}
              currentPage={currentPage}
              total={total}
              pageCount={pageCount}
            />
          </div>
        )}
      </SectionCard>

      <SectionCard className="p-[11px_13px] bg-[#F5F1ED]">
        <div className="flex items-center gap-[10px] rounded-[8px] px-[13px] py-[11px]">
          <ExternalLink
            aria-hidden="true"
            className="size-4 shrink-0 text-[#722F2F]"
          />
          <div className="flex flex-col gap-2">
            <p className="font-switzer text-[12px] font-semibold leading-[17px] text-[#722F2F]">
              30-day recovery window
            </p>
            <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
              Deleted items stay here for 30 days. Archived events are listed
              separately under Events.
            </p>
          </div>
        </div>
      </SectionCard>
    </section>
  );
}
