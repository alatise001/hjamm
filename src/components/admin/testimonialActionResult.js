import Link from 'next/link';

import AdminShell from '@/components/admin/adminShell';

export default function TestimonialActionResult({
  testimonial,
  heading,
  description,
  statusLabel,
}) {
  return (
    <AdminShell>
      <main className="px-[30px] py-[27px]">
        <div className="mx-auto max-w-[1020px]">
          <section className="flex flex-col gap-[18px] rounded-[9px] border border-admin-border bg-white px-6 py-[21px]">
            <div
              role="status"
              className="flex flex-col gap-[5px] rounded-[7px] bg-[#E5F1E9] px-[14px] py-3 text-[#225943]"
            >
              <h1 className="font-lora text-[24px] font-medium leading-[33px]">
                {heading}
              </h1>
              <p className="font-switzer text-[13px] leading-[18px]">
                {description}
              </p>
            </div>

            <div className="flex items-center gap-[24px]">
              <div className="flex flex-col gap-[5px]">
                <dt className="font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                  Record
                </dt>
                <dd className="font-switzer text-[16px] font-semibold leading-[22px] text-[#2C2C2C]">
                  {testimonial.quote}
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
            </div>

            <div className="flex items-center gap-[12px]">
              <Link
                href="/admin/team"
                className="inline-flex items-center rounded-[7px] bg-[#8B3A3A] px-[14px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
              >
                Back to team and testimonials
              </Link>
              <Link
                href="/admin/testimonials"
                className="inline-flex items-center rounded-[7px] border border-admin-border bg-white px-[13px] py-[9px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
              >
                View updated testimonials
              </Link>
            </div>
          </section>

          <p className="mt-[19px] rounded-[7px] bg-[#F5F1ED] px-[14px] py-3 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
            Sample decisions update the queue during this prototype session.
          </p>
        </div>
      </main>
    </AdminShell>
  );
}
