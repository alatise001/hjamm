'use client';

import { Search } from 'lucide-react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Field } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import { useQueryUpdater } from '@/components/admin/useQueryParams';

const AVAILABILITY_OPTIONS = [
  { value: 'all', label: 'All availability' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

export default function PrayerLineFilters({ search, availability, params }) {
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
            placeholder="Search by name or frequency…"
            aria-label="Search prayer lines"
            className="font-switzer text-[12px] placeholder:text-admin-muted"
          />
          <InputGroupAddon align="inline-start">
            <Search aria-hidden="true" className="size-4" />
          </InputGroupAddon>
        </InputGroup>
      </Field>

      <Select
        defaultValue={availability}
        onValueChange={(nextValue) => {
          updateQuery({ availability: nextValue, page: 1 });
        }}
      >
        <SelectTrigger className="h-10 w-full rounded-[7px] border border-admin-border bg-white px-[11px] font-switzer text-[12px] text-admin-muted sm:w-[160px]">
          <SelectValue placeholder="All availability" />
        </SelectTrigger>
        <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
          {AVAILABILITY_OPTIONS.map((option) => (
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