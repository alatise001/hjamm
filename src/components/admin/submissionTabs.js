'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const TABS = [
  { value: 'all', label: 'All submissions' },
  { value: 'prayer', label: 'Prayer requests' },
  { value: 'volunteer', label: 'Volunteer applications' },
  { value: 'registration', label: 'Event registrations' },
];

export default function SubmissionTabs({ tab, params }) {
  const router = useRouter();

  const updateQuery = useCallback(
    (value) => {
      const next = new URLSearchParams(params);

      if (value === 'all') {
        next.delete('tab');
      } else {
        next.set('tab', value);
      }

      next.delete('page');
      router.push(`?${next.toString()}`, { scroll: false });
    },
    [params, router]
  );

  return (
    <Tabs value={tab} onValueChange={updateQuery}>
      <TabsList className="flex flex-row gap-3 bg-transparent p-0 rounded-none">
        {TABS.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className="rounded-[6px] px-2 py-2 font-switzer text-[13px] font-semibold leading-[18px] transition-colors data-[state=active]:bg-admin-panel-active data-[state=active]:font-semibold data-[state=active]:text-admin-red-dark"
          >
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
