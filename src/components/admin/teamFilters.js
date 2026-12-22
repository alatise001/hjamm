'use client';

import { Search } from 'lucide-react';

import { Input } from '@/components/ui/input';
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
import { useQueryUpdater } from '@/components/admin/useQueryParams';

const ORDER_OPTIONS = [
  { value: 'default', label: 'Display order' },
  { value: 'name-asc', label: 'Name A–Z' },
  { value: 'name-desc', label: 'Name Z–A' },
  { value: 'newest', label: 'Newest first' },
];

export default function TeamFilters({ search, order, tab, params }) {
  const updateQuery = useQueryUpdater(params);
  const placeholder =
    tab === 'testimonials' ? 'Search testimonials…' : 'Search leadership profiles…';

  return (
    <section className="flex w-full items-center gap-8">
      <InputGroup className="flex h-9 w-full items-center gap-2 rounded-[7px] border border-admin-border bg-white px-3 font-switzer text-[13px] leading-[18px] text-admin-muted">
        <InputGroupAddon align="inline-start">
          <Search aria-hidden="true" className="size-4" />
        </InputGroupAddon>
        <InputGroupInput
          value={search}
          onChange={(event) => updateQuery({ search: event.target.value })}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-auto flex-1 border-0 bg-transparent px-0 py-0 text-[#2C2C2C] placeholder:text-[#4B5563] focus-visible:ring-0"
        />
      </InputGroup>

      <Select value={order} onValueChange={(value) => updateQuery({ order: value })}>
        <SelectTrigger className="flex h-9 w-50 items-center gap-3 rounded-[7px] border border-admin-border bg-white px-[11px] font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C] data-[state=open]:ring-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
          {ORDER_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value} className="text-[#2C2C2C]">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </section>
  );
}