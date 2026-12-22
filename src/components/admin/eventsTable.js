'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const PAGE_SIZE = 5;

const categoryLabels = {
  WORKSHOP: 'Workshop',
  RETREAT: 'Retreat',
  CONVENTION: 'Convention',
  YOUTH: 'Youth',
  LITURGICAL: 'Liturgy',
  PRAYER: 'Prayer',
};

const statusLabels = {
  PUBLISHED: 'Published',
  DRAFT: 'Draft',
  ARCHIVED: 'Archived',
};

function formatEventDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Africa/Lagos',
  }).format(date);
}

function StatusBadge({ status }) {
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

function FilterSelect({ label, value, options, onChange }) {
  return (
    <label className="relative min-w-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-[38px] w-full appearance-none rounded-[6px] border border-[#E8E3DD] bg-white px-3 pr-9 font-switzer text-[12px] text-[#2C2C2C] outline-none focus:border-[#8B3A3A] focus:ring-1 focus:ring-[#8B3A3A]"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#4B5563]"
      />
    </label>
  );
}

function EmptyState({ hasFilters, onClear }) {
  return (
    <div className="flex min-h-[138px] flex-col items-start justify-center px-[18px] py-6">
      <h2 className="font-gambetta text-[20px] font-medium leading-[22px] text-[#2C2C2C]">
        {hasFilters ? 'No matching events' : 'No events yet'}
      </h2>
      <p className="mt-2 font-switzer text-[12px] leading-[18px] text-[#4B5563]">
        {hasFilters
          ? 'Try a different title, category, or month, or clear the search or filters.'
          : 'Create your first event to add it to the ministry calendar.'}
      </p>
      {hasFilters && (
        <Button
          type="button"
          variant="outline"
          onClick={onClear}
          className="mt-3 h-9 rounded-[6px] border-[#E8E3DD] bg-white px-3 text-[12px] font-semibold normal-case text-[#8B3A3A]"
        >
          Clear filters
        </Button>
      )}
    </div>
  );
}

export default function EventsTable({ events, initialStatus = 'ALL' }) {
  const [status, setStatus] = useState(initialStatus);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [month, setMonth] = useState('ALL');
  const [page, setPage] = useState(1);

  const monthOptions = useMemo(() => {
    const months = new Map();

    events.forEach((event) => {
      const date = new Date(event.startDate);
      const value = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
      const label = new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(date);
      months.set(value, label);
    });

    return [
      { value: 'ALL', label: 'All dates' },
      ...Array.from(months, ([value, label]) => ({ value, label })).sort(
        ([left], [right]) => left.localeCompare(right),
      ),
    ];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return events.filter((event) => {
      const eventMonth = `${new Date(event.startDate).getUTCFullYear()}-${String(
        new Date(event.startDate).getUTCMonth() + 1,
      ).padStart(2, '0')}`;

      return (
        (status === 'ALL' || event.status === status) &&
        (category === 'ALL' || event.category === category) &&
        (month === 'ALL' || eventMonth === month) &&
        (!query || event.title.toLowerCase().includes(query))
      );
    });
  }, [category, events, month, search, status]);

  const pageCount = Math.max(1, Math.ceil(filteredEvents.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visibleEvents = filteredEvents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const hasFilters =
    status !== 'ALL' ||
    search.trim() !== '' ||
    category !== 'ALL' ||
    month !== 'ALL';

  function updateFilter(setter) {
    return (value) => {
      setter(value);
      setPage(1);
    };
  }

  function clearFilters() {
    setStatus('ALL');
    setSearch('');
    setCategory('ALL');
    setMonth('ALL');
    setPage(1);
  }

  const tabs = [
    { value: 'ALL', label: 'All events' },
    { value: 'PUBLISHED', label: 'Published' },
    { value: 'DRAFT', label: 'Drafts' },
    { value: 'ARCHIVED', label: 'Archived' },
  ];

  return (
    <>
      <div className="mt-5 flex gap-1 border-b border-[#E8E3DD]" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            onClick={() => updateFilter(setStatus)(tab.value)}
            className={`h-8 rounded-t-[6px] px-3 font-switzer text-[12px] transition-colors ${
              status === tab.value
                ? 'bg-[#F6EAE7] font-semibold text-[#722F2F]'
                : 'text-[#4B5563] hover:bg-[#F5F1ED]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-[19px] grid gap-2 md:grid-cols-[minmax(0,1fr)_148px_156px]">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="absolute left-[13px] top-1/2 size-4 -translate-y-1/2 text-[#4B5563]"
          />
          <Input
            value={search}
            onChange={(event) => updateFilter(setSearch)(event.target.value)}
            placeholder="Search by event title…"
            aria-label="Search by event title"
            className="h-[38px] rounded-[6px] border-[#E8E3DD] pl-9 pr-10 text-[12px] shadow-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => updateFilter(setSearch)('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#4B5563]"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <FilterSelect
          label="Event category"
          value={category}
          onChange={updateFilter(setCategory)}
          options={[
            { value: 'ALL', label: 'All categories' },
            ...Object.entries(categoryLabels).map(([value, label]) => ({
              value,
              label,
            })),
          ]}
        />
        <FilterSelect
          label="Event month"
          value={month}
          onChange={updateFilter(setMonth)}
          options={monthOptions}
        />
      </div>

      <section className="mt-3 overflow-hidden rounded-[9px] border border-[#E8E3DD] bg-white">
        <div className="hidden grid-cols-[minmax(0,466fr)_115fr_182fr_106fr_69fr] border-b border-[#E8E3DD] bg-[#F5F1ED] px-4 py-[11px] font-switzer text-[12px] font-semibold text-[#4B5563] md:grid">
          <span>Event</span>
          <span>Category</span>
          <span>Starts (WAT)</span>
          <span>Status</span>
          <span />
        </div>

        {visibleEvents.length === 0 ? (
          <EmptyState hasFilters={hasFilters} onClear={clearFilters} />
        ) : (
          visibleEvents.map((event) => (
            <article
              key={event.id}
              className="grid gap-3 border-b border-[#E8E3DD] px-4 py-[13px] last:border-b-0 md:grid-cols-[minmax(0,466fr)_115fr_182fr_106fr_69fr] md:items-center md:gap-0"
            >
              <div className="min-w-0">
                <h2 className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C]">
                  {event.title}
                </h2>
                <p className="truncate font-switzer text-[12px] leading-[15px] text-[#4B5563]">
                  {event.venue || 'Venue to be confirmed'}
                </p>
              </div>
              <p className="font-switzer text-[12px] text-[#2C2C2C]">
                {categoryLabels[event.category]}
              </p>
              <p className="font-switzer text-[12px] text-[#2C2C2C]">
                {formatEventDate(event.startDate)}
              </p>
              <div>
                <StatusBadge status={event.status} />
              </div>
              <Link
                href={`/admin/events/${event.id}`}
                className="font-switzer text-[12px] font-semibold text-[#8B3A3A] hover:underline"
              >
                {event.status === 'PUBLISHED' ? 'Open' : 'View'}
              </Link>
            </article>
          ))
        )}

        {visibleEvents.length > 0 && (
          <div className="flex items-center justify-between border-t border-[#E8E3DD] px-4 py-2">
            <p className="font-switzer text-[12px] text-[#4B5563]">
              {filteredEvents.length} event{filteredEvents.length === 1 ? '' : 's'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
                className="rounded-[6px] border border-[#E8E3DD] p-2 disabled:opacity-40"
              >
                <Image
                  src="/admin-assets/previous.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="size-4"
                />
              </button>
              <span className="font-switzer text-[12px] text-[#4B5563]">
                {currentPage}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage((value) => Math.min(pageCount, value + 1))
                }
                disabled={currentPage === pageCount}
                aria-label="Next page"
                className="rounded-[6px] border border-[#E8E3DD] p-2 disabled:opacity-40"
              >
                <Image
                  src="/admin-assets/next.svg"
                  alt=""
                  width={16}
                  height={16}
                  className="size-4"
                />
              </button>
            </div>
          </div>
        )}
      </section>

      <div className="mt-4 flex gap-3 rounded-[8px] border border-[#E8E3DD] bg-white px-[13px] py-[11px]">
        <Image
          src="/admin-assets/archive-note.svg"
          alt=""
          width={16}
          height={16}
          className="size-4 shrink-0"
        />
        <div>
          <p className="font-switzer text-[12px] font-semibold leading-[17px] text-[#2C2C2C]">
            Automatic archiving
          </p>
          <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
            Past events move to Archived and no longer show in Upcoming Soon.
          </p>
        </div>
      </div>
    </>
  );
}
