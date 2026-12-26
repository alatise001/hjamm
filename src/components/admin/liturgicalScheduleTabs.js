'use client';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQueryUpdater } from '@/components/admin/useQueryParams';

const TABS = [
  { value: 'all', label: 'All sessions' },
  { value: 'recurring', label: 'Recurring' },
  { value: 'one-time', label: 'One-time' },
];

export default function LiturgicalScheduleTabs({ tab, params }) {
  const updateQuery = useQueryUpdater(params);

  return (
    <Tabs value={tab} onValueChange={(value) => updateQuery({ tab: value, page: 1 })}>
      <TabsList className="flex h-auto gap-1 bg-transparent p-0 rounded-none">
        {TABS.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            className="h-8 rounded-[6px] px-3 font-switzer text-[12px] font-semibold leading-[17px] transition-colors data-[state=active]:bg-admin-panel-active data-[state=active]:text-admin-red-dark data-[state=inactive]:text-admin-muted data-[state=inactive]:hover:bg-admin-panel"
          >
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
