import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';

import { routes } from '@/routes';
import { getAdminMinistry } from '@/lib/adminMinistries';
import EditMinistryForm from './form';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function EditMinistryPage({ params }) {
  await requireUser();
  const { id } = await params;
  const ministry = await getAdminMinistry(id);

  if (!ministry) notFound();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminMinistries}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Ministries
        </Link>

        <section className="mt-[19px] flex items-center justify-between gap-9">
          <div className="flex flex-col gap-3 flex-1 min-w-0">
            <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
              Edit ministry
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Update the profile, contact information, and display order.
            </p>
          </div>
          <div className="flex items-center gap-8 shrink-0">
            <Link
              href={routes.adminMinistries}
              className="flex items-center gap-7 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:bg-admin-panel"
            >
              Cancel
            </Link>
            <button
              type="button"
              className="flex items-center gap-7 rounded-[7px] bg-admin-red px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-white hover:opacity-90 active:opacity-70"
            >
              Save changes
            </button>
          </div>
        </section>

        <EditMinistryForm ministry={ministry} />
      </div>
    </main>
  );
}
