'use client';

import { Search, ChevronDown } from 'lucide-react';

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

const TIMEZONE_OPTIONS = [
  { value: 'Africa/Lagos', label: 'Africa/Lagos · WAT' },
];

export default function LiturgicalScheduleFilters({ search, tab, status, params }) {
  const updateQuery = useQueryUpdater(params);

  return (
    <section className="flex w-full items-center gap-8">
      <Field>
        <InputGroup
          className="flex items-center gap-8 w-50 rounded-[7px] border border-admin-border bg-white px-[12px] py-[9px]"
        >
          <InputGroupInput
            value={search}
            onChange={(event) => {
              updateQuery({ search: event.target.value });
            }}
            placeholder="Search by session title…"
            aria-label="Search sessions"
            className="flex-1 px-0 py-0 placeholder:text-admin-muted"
          />
          <InputGroupAddon align="inline-start">
            <Search aria-hidden="true" className="size-4 text-admin-muted" />
          </InputGroupAddon>
        </InputGroup>
      </Field>

      <Select
        defaultValue="Africa/Lagos"
        onValueChange={() => {}}
      >
        <SelectTrigger
          className="flex items-center gap-9 rounded-[7px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink"
        >
          <SelectValue placeholder="Africa/Lagos · WAT" />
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
