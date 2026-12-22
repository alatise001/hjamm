'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import Link from 'next/link';
import { routes } from '@/routes';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const DISPLAY_ORDER_OPTIONS = [
  { value: 'auto', label: 'Next available position' },
  { value: '1', label: 'Position 1' },
  { value: '2', label: 'Position 2' },
  { value: '3', label: 'Position 3' },
  { value: '4', label: 'Position 4' },
  { value: '5', label: 'Position 5' },
];

export default function NewGalleryCollectionPage() {
  const router = useRouter();
  const [name, setName] = useState('Advent gatherings');
  const [description, setDescription] = useState('Sample photos from Advent services and prayer gatherings.');
  const [displayOrder, setDisplayOrder] = useState('auto');

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      const response = await fetch('/api/admin/gallery/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, displayOrder }),
      });

      if (!response.ok) {
        throw new Error('Failed to create collection');
      }

      const data = await response.json();
      router.push(routes.adminGallery);
    } catch (error) {
      console.error('Create collection error:', error);
      alert('Failed to create collection. Please try again.');
    }
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminGallery}
          className="inline-flex items-center gap-7 font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <span>←</span>
          Gallery
        </Link>

        <section className="mt-4 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-3 flex-1">
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              New collection
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Group related photos under one public gallery entry.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="h-[38px] rounded-[7px] border border-admin-border bg-white px-[13px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="new-collection-form"
              className="h-[38px] rounded-[7px] bg-admin-red px-[13px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
            >
              Create collection
            </Button>
          </div>
        </section>

        <section className="mt-4 flex gap-15">
          <form id="new-collection-form" onSubmit={handleSubmit} className="min-w-0 flex-1 flex-col gap-13">
            <section className="rounded-[9px] border border-admin-border bg-white p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Collection details
              </h2>

              <div className="flex flex-col gap-5">
                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Collection name *
                  </p>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Collection name"
                    required
                    className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-ink placeholder:text-admin-muted"
                  />
                </div>

                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Description
                  </p>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Description"
                    rows={3}
                    className="h-[90px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-ink placeholder:text-admin-muted resize-none"
                  />
                </div>

                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Display order
                  </p>
                  <Select
                    value={displayOrder}
                    onValueChange={setDisplayOrder}
                  >
                    <SelectTrigger
                      className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-muted"
                    >
                      <SelectValue placeholder="Select display order" />
                    </SelectTrigger>
                    <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                      {DISPLAY_ORDER_OPTIONS.map((option) => (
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
              </div>
            </section>
          </form>

          <aside className="shrink-0 w-[292px]">
            <section className="rounded-[9px] border border-admin-border bg-white p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Visibility
              </h2>

              <div className="flex flex-col gap-12">
                <div className="flex items-center gap-8">
                  <span className="rounded-full bg-[#F7EFDB] px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] text-[#765318]">
                    Draft
                  </span>
                </div>
                <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Start with a private collection. Add photos and publish when the collection is ready.
                </p>
                <div className="rounded-[7px] bg-admin-panel p-[9px_11px]">
                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    Sample values are prefilled for this prototype.
                  </p>
                </div>
              </div>
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}
