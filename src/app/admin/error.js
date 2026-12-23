'use client';

import { useEffect } from 'react';
import { redirect } from 'next/navigation';
import { AlertTriangle } from 'lucide-react';

import { Button } from '@/components/ui/button';

export default function AdminError({ error, unstable_retry }) {
  useEffect(() => {
    console.error('AdminError caught:', error?.digest, error?.message);
  }, [error]);

  if (error?.message === 'REDIRECT_TO_SIGN_IN') {
    redirect('/admin/sign-in');
  }

  if (error?.digest?.startsWith('NEXT_REDIRECT')) {
    throw error;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF8F5] px-6">
      <section className="w-full max-w-[480px] rounded-[10px] border border-[#E8E3DD] bg-white p-8 text-center">
        <AlertTriangle
          aria-hidden="true"
          className="mx-auto size-8 text-[#8B3A3A]"
        />
        <h1 className="mt-4 font-gambetta text-[30px] font-medium text-[#2C2C2C]">
          Dashboard unavailable
        </h1>
        <p className="mt-2 font-switzer text-[14px] leading-[20px] text-[#4B5563]">
          We could not load the latest workspace information. Please try again.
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
  );
}
