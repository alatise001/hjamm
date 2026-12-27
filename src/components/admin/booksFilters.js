'use client';

import { Search } from 'lucide-react';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

const TABS = [
  { value: 'all', label: 'All books' },
  { value: 'visible', label: 'Visible' },
  { value: 'hidden', label: 'Hidden' },
];

const ORDER_OPTIONS = [
  { value: 'default', label: 'Manual' },
  { value: 'title-asc', label: 'A to Z' },
];

export default function BooksFilters({ search, tab, order, params }) {
  const updateQuery = useQueryUpdater(params);

  return (
    <section className="flex flex-col gap-3">
      <Tabs value={tab} onValueChange={(value) => updateQuery({ tab: value })}>
        <TabsList className="flex flex-row gap-3 bg-transparent p-0 rounded-none">
          {TABS.map((item) => (
            <TabsTrigger
              key={item.value}
              value={item.value}
              className="rounded-[6px] px-[11px] py-[7px] font-switzer text-[12px] font-semibold leading-[17px] transition-colors data-[state=active]:bg-[#F6EAE7] data-[state=active]:text-[#722F2F] data-[state=inactive]:text-[#4B5563]"
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <section className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <InputGroup className="h-10 w-full rounded-[7px] border border-admin-border bg-white px-[12px] font-switzer text-[12px] sm:max-w-[700px] sm:flex-1">
          <InputGroupAddon align="inline-start">
            <Search aria-hidden="true" className="size-4 text-admin-muted" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(event) => updateQuery({ search: event.target.value })}
            placeholder="Search by title or author…"
            aria-label="Search books"
            className="flex-1 px-0 py-0 placeholder:text-admin-muted"
          />
        </InputGroup>

        <Select
          value={order}
          onValueChange={(value) => updateQuery({ order: value })}
        >
          <SelectTrigger className="h-10 w-full rounded-[7px] border border-admin-border bg-white px-[11px] font-switzer text-[13px] text-admin-ink sm:w-[170px]">
            <SelectValue placeholder="Display order" />
          </SelectTrigger>
          <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
            {ORDER_OPTIONS.map((option) => (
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
    </section>
  );
}