'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';

export default function PaginationControls({
  params,
  currentPage,
  total,
  pageCount,
}) {
  const lastPage = pageCount ?? Math.max(1, currentPage);
  const isFirst = pageCount ? currentPage <= 1 : false;
  const isLast = pageCount ? currentPage >= lastPage : false;

  const urlFor = (page) => {
    const next = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === '') {
        continue;
      }

      next.set(key, String(value));
    }

    next.set('page', String(page));
    return `?${next.toString()}`;
  };

  return (
    <div className="flex items-center justify-between gap-8 px-[15px] py-[8px]">
      <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
        Showing {total} record{total === 1 ? '' : 's'}
      </p>
      <Pagination>
        <PaginationContent className="flex items-center gap-8">
          <PaginationItem>
            {isFirst ? (
              <span
                aria-disabled="true"
                className="flex h-[34px] w-[64px] items-center justify-center rounded-[7px] border border-admin-border bg-white text-admin-muted opacity-50"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
              </span>
            ) : (
              <PaginationLink asChild>
                <Link
                  href={urlFor(currentPage - 1)}
                  aria-label="Previous page"
                  className="flex h-[34px] w-[64px] items-center justify-center rounded-[7px] border border-admin-border bg-white font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </Link>
              </PaginationLink>
            )}
          </PaginationItem>
          <PaginationItem>
            <span
              aria-current="page"
              className="flex h-[34px] w-[64px] items-center justify-center font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
            >
              {currentPage}
            </span>
          </PaginationItem>
          <PaginationItem>
            {isLast ? (
              <span
                aria-disabled="true"
                className="flex h-[34px] w-[64px] items-center justify-center rounded-[7px] border border-admin-border bg-white text-admin-muted opacity-50"
              >
                <ChevronRight aria-hidden="true" className="size-4" />
              </span>
            ) : (
              <PaginationLink asChild>
                <Link
                  href={urlFor(currentPage + 1)}
                  aria-label="Next page"
                  className="flex h-[34px] w-[64px] items-center justify-center rounded-[7px] border border-admin-border bg-white font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
                >
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Link>
              </PaginationLink>
            )}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
