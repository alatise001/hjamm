'use client';

import DashboardError from '@/components/admin/dashboardError';

export default function AdminError({ unstable_retry }) {
  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      <DashboardError onRetry={unstable_retry} />
    </div>
  );
}
