'use client';

import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';

import AdminShell from './adminShell';

export default function AdminAccessDenied() {
  return (
    <AdminShell>
      <main className="flex min-h-[calc(100vh-63px)] items-center justify-center px-6">
        <section className="w-full max-w-[480px] rounded-[10px] border border-[#E8E3DD] bg-white p-8 text-center">
          <ShieldAlert
            aria-hidden="true"
            className="mx-auto size-8 text-[#8B3A3A]"
          />
          <h1 className="mt-4 font-gambetta text-[30px] font-medium text-[#2C2C2C]">
            You do not have access
          </h1>
          <p className="mt-2 font-switzer text-[14px] leading-[20px] text-[#4B5563]">
            Your account is not authorised to view this area.
          </p>
          <Link
            href="/admin"
            className="mt-6 inline-flex items-center gap-2 h-10 rounded-[7px] px-5 border border-[#E8E3DD] bg-[#8B3A3A] text-white font-switzer text-[13px] font-semibold normal-case hover:opacity-90"
          >
            <span>Back to dashboard</span>
          </Link>
        </section>
      </main>
    </AdminShell>
  );
}
