import Link from 'next/link';

import { routes } from '@/routes';
import { getAdminPhoto } from '@/lib/adminGallery';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params, searchParams }) {
  const { id } = await params;
  const paramsObj = await searchParams;
  const action = paramsObj.get('action') || 'approved';
  const photo = await getAdminPhoto(id);

  return {
    title: `Photo ${action} | HJAMM Admin`,
  };
}

export default async function GalleryActionSuccessPage({ params, searchParams }) {
  await requireUser();
  const { id } = await params;
  const paramsObj = await searchParams;
  const action = paramsObj.get('action') || 'approved';
  const photo = await getAdminPhoto(id);

  const isApproved = action === 'approved';
  const title = isApproved ? 'Photo approved' : 'Photo rejected';
  const description = isApproved
    ? `The photo was added to ${photo.collection?.title || 'a collection'} and is no longer pending review.`
    : 'The photo has been rejected and will not be published.';
  const statusValue = isApproved ? 'Approved' : 'Rejected';
  const statusBg = isApproved ? 'bg-[#E5F1E9] text-[#225943]' : 'bg-[#F9E6E3] text-[#722F2F]';

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={`${routes.adminGallery}?tab=submitted`}
          className="flex items-center gap-7 text-admin-red font-switzer text-[13px] font-semibold leading-[18px] mb-6"
        >
          ← Submitted photos
        </Link>

        <section className="flex flex-col gap-19">
          <section
            className="flex flex-col gap-18 rounded-[9px] border border-admin-border bg-white p-[21px_24px]"
          >
            <section
              className={`flex flex-col gap-5 rounded-[7px] p-[12px_14px] bg-admin-success-bg text-admin-success-text`}
            >
              <h2 className="font-lora text-[24px] font-medium leading-[33px] text-admin-success-text">
                {title}
              </h2>
              <p className="font-switzer text-[13px] leading-[18px] text-admin-success-text">
                {description}
              </p>
            </section>

            <section className="flex items-center gap-24">
              <section className="flex flex-col gap-5">
                <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-muted">
                  Updated record
                </p>
                <p className="font-switzer text-[16px] font-semibold leading-[22px] text-admin-ink truncate">
                  {photo.caption || 'Untitled'}
                </p>
              </section>
              <section className="flex flex-col gap-5">
                <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-muted">
                  New status
                </p>
                <span className={`inline-flex items-center gap-2 rounded-[18px] ${statusBg} px-3 py-1 font-switzer text-[11px] font-semibold leading-[15px] shrink-0`}>
                  {statusValue}
                </span>
              </section>
            </section>

            <section className="flex items-center gap-12">
              <Link
                href={routes.adminGallery}
                className="flex items-center gap-7 rounded-[7px] bg-admin-red px-[10px] py-[14px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
              >
                Back to gallery
              </Link>
              <Link
                href={`${routes.adminGallery}?tab=submitted`}
                className="flex items-center gap-7 rounded-[7px] border border-admin-border bg-white px-[9px] py-[13px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:bg-admin-panel"
              >
                View updated photo queue
              </Link>
            </section>
          </section>

          <section className="flex flex-col gap-5 rounded-[7px] p-[12px_14px] bg-admin-panel">
            <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
              Sample decisions update the queue during this prototype session.
            </p>
          </section>
        </section>
      </div>
    </main>
  );
}