'use client';

import { AlertTriangle, Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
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

const VISIBILITY_OPTIONS = [
  { value: 'all', label: 'All visibility' },
  { value: 'visible', label: 'Visible' },
  { value: 'hidden', label: 'Hidden' },
];

export default function MinistryFilters({ search, visibility, params }) {
  const updateQuery = useQueryUpdater(params);

  return (
    <section className="flex w-full items-center gap-8">
      <Field>
        <InputGroup className="flex items-center gap-1 w-50 rounded-[7px] border border-admin-border bg-white py-[9px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-muted">
          <InputGroupInput
            value={search}
            onChange={(event) => {
              updateQuery({ search: event.target.value });
            }}
            placeholder="Search by ministry name…"
            aria-label="Search ministries"
            className="flex-1 px-0 py-0 placeholder:text-admin-muted"
          />
          <InputGroupAddon align="inline-start">
            <Search />
          </InputGroupAddon>
        </InputGroup>
      </Field>

      <Select
        defaultValue={visibility}
        onValueChange={(nextValue) => {
          updateQuery({ visibility: nextValue });
        }}
      >
        <SelectTrigger className="flex items-center gap-3 w-50 rounded-[7px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-muted data-[state=open]:text-admin-ink">
          <SelectValue placeholder="All visibility" />
        </SelectTrigger>
        <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
          {VISIBILITY_OPTIONS.map((option) => (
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
