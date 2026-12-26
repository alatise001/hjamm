'use client';

import { Search } from 'lucide-react';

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
import { Field } from '@/components/ui/field';
import { useQueryUpdater } from '@/components/admin/useQueryParams';
import { SCHEDULE_TIME_ZONES } from '@/lib/date';

const TIMEZONE_OPTIONS = [
  { value: 'all', label: 'All timezones' },
  ...SCHEDULE_TIME_ZONES,
];

export default function LiturgicalScheduleFilters({ search, tab, status, params }) {
  const updateQuery = useQueryUpdater(params);

  return (
    <section className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
      <Field className="w-full sm:max-w-[360px]">
        <InputGroup className="h-10 w-full rounded-[7px] border border-admin-border bg-white">
          <InputGroupInput
            value={search}
            onChange={(event) => {
              updateQuery({ search: event.target.value, page: 1 });
            }}
            placeholder="Search by session title…"
            aria-label="Search sessions"
            className="font-switzer text-[12px] placeholder:text-admin-muted"
          />
          <InputGroupAddon align="inline-start">
            <Search aria-hidden="true" className="size-4 text-admin-muted" />
          </InputGroupAddon>
        </InputGroup>
      </Field>

      <Select
        defaultValue={params.timezone || 'all'}
        onValueChange={(value) => updateQuery({ timezone: value, page: 1 })}
      >
        <SelectTrigger
          className="h-10 w-full rounded-[7px] border border-admin-border bg-white px-[11px] font-switzer text-[12px] text-admin-ink sm:w-[170px]"
        >
          <SelectValue placeholder="All timezones" />
        </SelectTrigger>
        <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
          {TIMEZONE_OPTIONS.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              className="text-admin-ink"
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </section>
  );
}
