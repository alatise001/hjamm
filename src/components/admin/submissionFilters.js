'use client';

import { Search } from 'lucide-react';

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
import { useQueryUpdater } from '@/components/admin/useQueryParams';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'NEW', label: 'New' },
  { value: 'PRAYED_FOR', label: 'Prayed for' },
  { value: 'IN_PROGRESS', label: 'In progress' },
  { value: 'HANDLED', label: 'Handled' },
];

const URGENCY_OPTIONS = [
  { value: 'all', label: 'All urgency' },
  { value: 'urgent', label: 'Urgent only' },
  { value: 'regular', label: 'Not urgent' },
];

function FilterSelect({ value, options, onChange, label }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        aria-label={label}
        className="h-10 w-full rounded-[7px] border border-admin-border bg-white px-[11px] font-switzer text-[12px] text-admin-muted sm:w-[150px]"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="bg-white border border-admin-border">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function SubmissionFilters({ search, status, urgency, params }) {
  const updateQuery = useQueryUpdater(params);
  return (
    <section className="flex w-full flex-col gap-3 sm:flex-row sm:items-center">
      <InputGroup className="h-10 w-full rounded-[7px] border border-admin-border bg-white sm:max-w-[360px]">
        <InputGroupInput
          value={search}
          onChange={(event) =>
            updateQuery({ search: event.target.value, page: 1 })
          }
          placeholder="Search by reference or sender…"
          aria-label="Search submissions"
          className="font-switzer text-[12px]"
        />
        <InputGroupAddon align="inline-start">
          <Search aria-hidden="true" className="size-4" />
        </InputGroupAddon>
      </InputGroup>
      <FilterSelect
        value={status}
        options={STATUS_OPTIONS}
        label="Status"
        onChange={(next) => updateQuery({ status: next, page: 1 })}
      />
      <FilterSelect
        value={urgency}
        options={URGENCY_OPTIONS}
        label="Urgency"
        onChange={(next) => updateQuery({ urgency: next, page: 1 })}
      />
    </section>
  );
}
