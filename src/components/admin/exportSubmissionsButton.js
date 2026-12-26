'use client';

import Link from 'next/link';
import { Download } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function ExportSubmissionsButton({ filters }) {
  const params = new URLSearchParams();

  if (filters.tab && filters.tab !== 'all') {
    params.set('tab', filters.tab);
  }
  if (filters.status && filters.status !== 'all') {
    params.set('status', filters.status);
  }
  if (filters.urgency && filters.urgency !== 'all') {
    params.set('urgency', filters.urgency);
  }

  const href = `/admin/submissions/export${params.toString() ? `?${params.toString()}` : ''}`;

  return (
    <Link href={href}>
      <Button
        type="button"
        className="flex items-center gap-8 rounded-[7px] border border-admin-border bg-white px-[12px] py-[9px] font-switzer text-[13px] font-semibold leading-[18px] normal-case text-admin-red"
      >
        <Download aria-hidden="true" className="size-4" />
        Export CSV
      </Button>
    </Link>
  );
}
