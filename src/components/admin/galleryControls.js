'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { Search, Upload } from 'lucide-react';
import { routes } from '@/routes';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { Field, FieldLabel } from '@/components/ui/field';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/components/ui/input-group';
import Link from 'next/link';

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most recent' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'name', label: 'Name A–Z' },
];

export default function GalleryControls({ search, sort }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateQuery = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams.toString());

      for (const [key, value] of Object.entries(updates)) {
        if (value === 'recent' || value === '') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }

      router.push(`?${next.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  return (
    <section className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="flex w-full flex-1 flex-col gap-3 sm:flex-row">
        <Field>
          <InputGroup className="h-10 w-full rounded-[7px] border border-admin-border bg-white font-switzer text-[13px] text-admin-muted sm:max-w-[360px]">
            <InputGroupInput
              value={search}
              onChange={(event) => {
                updateQuery({ search: event.target.value });
              }}
              placeholder="Search collections…"
              aria-label="Search collections"
              className="flex-1 px-0 py-0 placeholder:text-admin-muted"
            />

            <InputGroupAddon align="inline-start">
              <Search />
            </InputGroupAddon>
          </InputGroup>
        </Field>

        <Select
          value={sort}
          onValueChange={(value) => {
            updateQuery({ sort: value });
          }}
        >
          <SelectTrigger className="h-10 w-full rounded-[7px] border border-admin-border bg-white px-[11px] font-switzer text-[13px] text-admin-muted sm:w-[170px]">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
            {SORT_OPTIONS.map((option) => (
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
      </div>
      <Button asChild variant="admin-outline" size="sm">
        <Link href={routes.adminBulkUploadGallery}>
          <Upload aria-hidden="true" className="size-4" />
          Bulk upload
        </Link>
      </Button>
    </section>
  );
}
