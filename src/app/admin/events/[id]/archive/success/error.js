'use client';

import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

import AdminShell from '@/components/admin/adminShell';
import { Button } from '@/components/ui/button';

export default function ArchiveEventSuccessError({ error, unstable_retry }) {
  useEffect(() => {
    console.error('Unable to load the archived event result', error);
  }, [error]);

  return (
    <AdminShell showNavigation={false}>
      <main className="flex min-h-[calc(100vh-63px)] items-center justify-center px-6">
        <section className="w-full max-w-[480px] rounded-[10px] border border-[#E8E3DD] bg-white p-8 text-center">
          <AlertTriangle
            aria-hidden="true"
            className="mx-auto size-8 text-[#8B3A3A]"
          />
          <h1 className="mt-4 font-gambetta text-[30px] font-medium text-[#2C2C2C]">
            Event result unavailable
          </h1>
          <p className="mt-2 font-switzer text-[14px] leading-[20px] text-[#4B5563]">
            We could not load the event result. Please try again.
          </p>
          <Button
            type="button"
            onClick={unstable_retry}
            className="mt-6 h-10 rounded-[7px] px-5 text-[13px] font-semibold normal-case"
          >
            Try again
          </Button>
        </section>
      </main>
    </AdminShell>
  );
}
