'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

import { routes } from '@/routes';

export default function GalleryTabs({ activeTab, pendingCount = 0 }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const onTabChange = useCallback(
    (tab) => {
      const next = new URLSearchParams(searchParams.toString());
      if (tab === 'submitted') {
        next.set('tab', 'submitted');
      } else {
        next.delete('tab');
      }
      router.push(`?${next.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  return (
    <section className="flex items-center gap-13">
      <button
        type="button"
        onClick={() => onTabChange('collections')}
        className={`rounded-[6px] px-2 py-2 font-switzer text-[13px] font-semibold leading-[18px] transition-colors ${
          activeTab === 'collections'
            ? 'bg-admin-panel-active text-admin-red-dark'
            : 'text-admin-muted hover:bg-admin-panel'
        }`}
      >
        Collections
      </button>
      <button
        type="button"
        onClick={() => onTabChange('submitted')}
        className={`rounded-[6px] px-2 py-2 font-switzer text-[13px] font-semibold leading-[18px] transition-colors ${
          activeTab === 'submitted'
            ? 'bg-admin-panel-active text-admin-red-dark'
            : 'text-admin-muted hover:bg-admin-panel'
        }`}
      >
        Submitted photos · {pendingCount} pending
      </button>
    </section>
  );
}
