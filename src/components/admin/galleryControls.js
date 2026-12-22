'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { ChevronDown, Search, Upload } from 'lucide-react';
import { routes } from '@/routes';

import { Input } from '@/components/ui/input';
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
  InputGroupText,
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
    <section className="flex items-center gap-10">
      <div className="flex w-full items-center gap-8">
        <Field>
          <InputGroup className="flex items-center gap-1 w-50 rounded-[7px] border border-admin-border bg-white py-[9px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-muted">
            <InputGroupInput
              value={search}
              onChange={(event) => {
                updateQuery({ search: event.target.value });
              }}
              placeholder="Search collections…"
              aria-label="Search collections"
              className="flex-1 px-0 py-0 placeholder:text-admin-muted"

              // className="flex-1 px-0 py-0 text-[12px] h-full leading-[17px] rounded-[7px] bg-white text-admin-muted placeholder:text-admin-muted"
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
          <SelectTrigger className="flex items-center gap-3 w-50 rounded-[7px] border border-admin-border bg-white px-[11px] py-[9px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-muted data-[state=open]:text-admin-ink">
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
      <Link href={`${routes.adminBulkUploadGallery}`}>
        <Button
          type="button"
          variant="admin-outline"
          className="flex items-center capitalize h-[36px] md:h-[36px] gap-2"
          onClick={() => {
            updateQuery({ bulkUpload: 'true' });
          }}
        >
          <Upload aria-hidden="true" className="size-4" />
          Bulk upload
        </Button>
      </Link>
    </section>
  );
}
