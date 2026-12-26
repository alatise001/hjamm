'use client';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQueryUpdater } from '@/components/admin/useQueryParams';

const TABS = [
  { value: 'all', label: 'All ministries' },
  { value: 'visible', label: 'Visible' },
  { value: 'hidden', label: 'Hidden' },
];

export default function MinistryTabs({ tab, params }) {
  const updateQuery = useQueryUpdater(params);

  return (
    <Tabs value={tab} onValueChange={(value) => updateQuery({ visibility: value, page: 1 })}>
      <TabsList className="flex h-auto gap-1 bg-transparent p-0 rounded-none">
        {TABS.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className="h-8 rounded-[6px] px-3 font-switzer text-[12px] font-semibold leading-[17px] transition-colors data-[state=active]:bg-[#F6EAE7] data-[state=active]:text-[#722F2F] data-[state=inactive]:text-admin-ink data-[state=inactive]:hover:bg-admin-panel"
          >
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
