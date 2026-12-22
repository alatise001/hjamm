'use client';

import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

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

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'new', label: 'New' },
  { value: 'urgent', label: 'Urgent' },
];

const URGENCY_OPTIONS = [
  { value: 'all', label: 'All urgency' },
  { value: 'urgent', label: 'Urgent only' },
];

function FilterSelect({ label, value, options, param, updateQuery }) {
  return (
    <Select
      defaultValue={value}
      onValueChange={(nextValue) => {
        updateQuery({ [param]: nextValue });
      }}
    >
      <SelectTrigger className="flex items-center gap-3 w-50 rounded-[7px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-muted data-[state=open]:text-admin-ink">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
        {options.map((option) => (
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
  );
}

export default function SubmissionFilters({ search, status, urgency, params }) {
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
            placeholder="Search by reference or sender…"
            aria-label="Search submissions"
            className="flex-1 px-0 py-0 placeholder:text-admin-muted"
          />
          <InputGroupAddon align="inline-start">
            <Search />
          </InputGroupAddon>
        </InputGroup>
      </Field>

      <FilterSelect
        label="All statuses"
        value={status}
        options={STATUS_OPTIONS}
        param="status"
        updateQuery={updateQuery}
      />
      <FilterSelect
        label="Urgency"
        value={urgency}
        options={URGENCY_OPTIONS}
        param="urgency"
        updateQuery={updateQuery}
      />
    </section>
  );
}
