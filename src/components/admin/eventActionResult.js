import Link from 'next/link';

import AdminShell from '@/components/admin/adminShell';

export default function EventActionResult({
  event,
  heading,
  description,
  statusLabel,
  returnHref,
}) {
  return (
    <AdminShell showNavigation={false}>
      <main className="px-[30px] py-[27px]">
        <div className="mx-auto max-w-[1020px]">
          <section className="flex flex-col gap-[18px] rounded-[9px] border border-[#E8E3DD] bg-white px-6 py-[21px]">
            <div
              role="status"
              className="flex flex-col gap-[5px] rounded-[7px] bg-[#E5F1E9] px-[14px] py-3 text-[#225943]"
            >
              <h1 className="font-gambetta text-[24px] font-medium leading-[33px]">
                {heading}
              </h1>
              <p className="font-switzer text-[13px] leading-[18px]">
                {description}
              </p>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2 sm:gap-6">
              <div className="flex flex-col gap-[5px]">
                <dt className="font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                  Record
                </dt>
                <dd className="font-switzer text-[16px] font-semibold leading-[22px] text-[#2C2C2C]">
                  {event.title}
                </dd>
              </div>
              <div className="flex flex-col gap-[5px]">
                <dt className="font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                  Status after action
                </dt>
                <dd className="font-switzer text-[16px] font-semibold leading-[22px] text-[#2C2C2C]">
                  {statusLabel}
                </dd>
              </div>
            </dl>

            <div>
              <Link
                href={returnHref}
                className="inline-flex items-center rounded-[7px] bg-[#8B3A3A] px-[14px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
              >
                Back to events
              </Link>
            </div>
          </section>

          <p className="mt-[19px] rounded-[7px] bg-[#F5F1ED] px-[14px] py-3 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
            Sample event changes carry through to the lists during this
            prototype session.
          </p>
        </div>
      </main>
    </AdminShell>
  );
}
