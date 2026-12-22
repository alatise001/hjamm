'use client';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useQueryUpdater } from '@/components/admin/useQueryParams';

export default function TeamTabs({ tab, pendingCount, params }) {
  const updateQuery = useQueryUpdater(params);

  return (
    <Tabs value={tab} onValueChange={(value) => updateQuery({ tab: value })}>
      <TabsList className="flex h-auto flex-row gap-3 bg-transparent p-0 rounded-none">
        <TabsTrigger
          value="leadership"
          className="rounded-[6px] px-2 py-2 font-switzer text-[12px] font-semibold leading-[17px] transition-colors text-[#4B5563] data-[state=active]:bg-[#F6EAE7] data-[state=active]:text-[#722F2F]"
        >
          Leadership
        </TabsTrigger>
        <TabsTrigger
          value="testimonials"
          className="rounded-[6px] px-2 py-2 font-switzer text-[12px] font-semibold leading-[17px] transition-colors text-[#4B5563] data-[state=active]:bg-[#F6EAE7] data-[state=active]:text-[#722F2F]"
        >
          Testimonials
          {pendingCount > 0 ? ` · ${pendingCount} pending` : ''}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}