import Link from 'next/link';
import { CalendarX, Search, X } from 'lucide-react';

import PaginationControls from '@/components/admin/paginationControls';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EVENT_CATEGORIES } from '@/lib/eventConstants';
import { formatEventDate } from '@/lib/date';

const statusLabels = {
  PUBLISHED: 'Published',
  DRAFT: 'Draft',
  ARCHIVED: 'Archived',
};

function monthLabel(value) {
  const [year, month] = value.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

function queryHref(params, updates) {
  const query = new URLSearchParams();
  const merged = { ...params, ...updates };
  for (const [key, value] of Object.entries(merged)) {
    if (value !== undefined && value !== '' && value !== 'ALL') {
      query.set(key, String(value));
    }
  }
  const value = query.toString();
  return value ? `/admin/events?${value}` : '/admin/events';
}

function EventStatusBadge({ status }) {
  const styles = {
    PUBLISHED: 'bg-[#E5F1E9] text-[#225943]',
    DRAFT: 'bg-[#FFF2D8] text-[#805600]',
    ARCHIVED: 'bg-[#F5F1ED] text-[#4B5563]',
  };

  return (
    <span
      className={`inline-flex rounded-full px-2 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${styles[status]}`}
    >
      {statusLabels[status]}
    </span>
  );
}

function EmptyState({ hasFilters }) {
  return (
    <div className="flex min-h-[138px] flex-col items-center justify-center px-[18px] py-6 text-center">
      <CalendarX aria-hidden="true" className="size-5 text-admin-red" />
      <h2 className="mt-2 font-gambetta text-[20px] font-medium leading-[22px] text-[#2C2C2C]">
        {hasFilters ? 'No matching events' : 'No events yet'}
      </h2>
      <p className="mt-2 font-switzer text-[12px] leading-[18px] text-[#4B5563]">
        {hasFilters
          ? 'Try another title, category, status, or month.'
          : 'Create your first event to add it to the ministry calendar.'}
      </p>
      {hasFilters && (
        <Button asChild variant="admin-outline" size="sm" className="mt-3">
          <Link href="/admin/events">Clear filters</Link>
        </Button>
      )}
    </div>
  );
}

export default function EventsTable({
  events,
  months,
  params,
  total,
  page,
  pageCount,
}) {
  const hasFilters =
    params.status !== 'ALL' ||
    params.category !== 'ALL' ||
    params.month !== 'ALL' ||
    Boolean(params.search);
  const tabs = [
    { value: 'ALL', label: 'All events' },
    { value: 'PUBLISHED', label: 'Published' },
    { value: 'DRAFT', label: 'Drafts' },
    { value: 'ARCHIVED', label: 'Archived' },
  ];

  return (
    <>
      <nav className="mt-5 flex gap-1 overflow-x-auto border-b border-[#E8E3DD]" aria-label="Event status">
        {tabs.map((tab) => (
          <Link
            key={tab.value}
            href={queryHref(params, { status: tab.value, page: 1 })}
            aria-current={params.status === tab.value ? 'page' : undefined}
            className={`h-8 shrink-0 rounded-t-[6px] px-3 py-2 font-switzer text-[12px] transition-colors ${
              params.status === tab.value
                ? 'bg-[#F6EAE7] font-semibold text-[#722F2F]'
                : 'text-[#4B5563] hover:bg-[#F5F1ED]'
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </nav>

      <form className="mt-[19px] grid gap-2 md:grid-cols-[minmax(0,1fr)_148px_156px_auto]">
        <input type="hidden" name="status" value={params.status} />
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-[13px] top-1/2 size-4 -translate-y-1/2 text-[#4B5563]"
          />
          <Input
            name="search"
            defaultValue={params.search}
            placeholder="Search by event title"
            aria-label="Search by event title"
            className="h-[38px] rounded-[6px] border-[#E8E3DD] pl-9 pr-10 text-[12px] shadow-none"
          />
          {params.search && (
            <Link
              href={queryHref(params, { search: '', page: 1 })}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#4B5563]"
            >
              <X className="size-4" />
            </Link>
          )}
        </div>
        <label>
          <span className="sr-only">Event category</span>
          <select
            name="category"
            defaultValue={params.category}
            className="h-[38px] w-full rounded-[6px] border border-[#E8E3DD] bg-white px-3 font-switzer text-[12px] text-[#2C2C2C]"
          >
            <option value="ALL">All categories</option>
            {EVENT_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Event month</span>
          <select
            name="month"
            defaultValue={params.month}
            className="h-[38px] w-full rounded-[6px] border border-[#E8E3DD] bg-white px-3 font-switzer text-[12px] text-[#2C2C2C]"
          >
            <option value="ALL">All dates</option>
            {months.map((month) => (
              <option key={month} value={month}>
                {monthLabel(month)}
              </option>
            ))}
          </select>
        </label>
        <Button type="submit" variant="admin" size="sm">
          Apply
        </Button>
      </form>

      <section className="mt-3 overflow-hidden rounded-[9px] border border-[#E8E3DD] bg-white">
        {events.length === 0 ? (
          <EmptyState hasFilters={hasFilters} />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-[#F5F1ED] hover:bg-[#F5F1ED]">
                <TableHead>Event</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Starts (WAT)</TableHead>
                <TableHead>Status</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => (
                <TableRow key={event.id}>
                  <TableCell className="max-w-[300px] whitespace-normal">
                    <p className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C]">
                      {event.title}
                    </p>
                    <p className="truncate font-switzer text-[12px] leading-[15px] text-[#4B5563]">
                      {event.venue || 'Venue to be confirmed'}
                    </p>
                  </TableCell>
                  <TableCell className="font-switzer text-[12px] text-[#2C2C2C]">
                    {EVENT_CATEGORIES.find(
                      ({ value }) => value === event.category,
                    )?.label ?? ''}
                  </TableCell>
                  <TableCell className="font-switzer text-[12px] text-[#2C2C2C]">
                    {formatEventDate(event.startDate)}
                  </TableCell>
                  <TableCell>
                    <EventStatusBadge status={event.status} />
                  </TableCell>
                  <TableCell className="text-right">
                    <Link
                      href={`/admin/events/${event.id}`}
                      className="font-switzer text-[12px] font-semibold text-[#8B3A3A] hover:underline"
                    >
                      {event.status === 'PUBLISHED' ? 'Open' : 'View'}
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
        {events.length > 0 && (
          <PaginationControls
            params={params}
            currentPage={page}
            total={total}
            pageCount={pageCount}
          />
        )}
      </section>

      <div className="mt-4 flex gap-3 rounded-[8px] border border-[#E8E3DD] bg-white px-[13px] py-[11px]">
        <CalendarX aria-hidden="true" className="size-4 shrink-0 text-admin-red" />
        <div>
          <p className="font-switzer text-[12px] font-semibold leading-[17px] text-[#2C2C2C]">
            Archive completed events
          </p>
          <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
            Past events remain public until an administrator archives or
            unpublishes them.
          </p>
        </div>
      </div>
    </>
  );
}
