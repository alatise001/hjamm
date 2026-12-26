'use client';

import { AlertTriangle } from 'lucide-react';

import { Button } from '@/components/ui/button';

// Shared admin dependency error state; pass onRetry for a Next error-boundary retry.
export default function DashboardError({ onRetry }) {
  return (
    <main className="flex min-h-[calc(100vh-63px)] items-center justify-center px-6">
      <section className="w-full max-w-[480px] rounded-[10px] border border-[#E8E3DD] bg-white p-8 text-center">
        <AlertTriangle
          aria-hidden="true"
          className="mx-auto size-8 text-[#8B3A3A]"
        />
        <h1 className="mt-4 font-gambetta text-[30px] font-medium text-[#2C2C2C]">
          Dashboard unavailable
        </h1>
        <p className="mt-2 font-switzer text-[14px] leading-[20px] text-[#4B5563]">
          We could not reach the workspace database. Check your connection and
          try again.
        </p>
        <Button
          type="button"
          onClick={onRetry || (() => window.location.reload())}
          variant="admin"
          size="sm"
          className="mt-6"
        >
          Try again
        </Button>
      </section>
    </main>
  );
}
