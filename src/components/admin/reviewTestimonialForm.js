'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { formatDate } from '@/lib/date';
import { routes } from '@/routes';
import { approveTestimonial, hideTestimonial } from '@/lib/adminTeamActions';
import SectionCard from '@/components/admin/sectionCard';

function StatusBadge({ status }) {
  return (
    <span className="inline-flex w-fit items-center rounded-full bg-[#F7EFDB] px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] tracking-[0.1em] text-[#765318]">
      {status === 'PENDING' ? 'Pending' : 'Published'}
    </span>
  );
}

export default function ReviewTestimonialForm({ testimonial }) {
  const isPending = testimonial.status === 'PENDING';
  const verb = isPending ? 'Received' : 'Published';
  const authorName = testimonial.authorName || 'Anonymous';
  const heading = isPending ? 'Review testimonial' : 'Manage testimonial';
  const intro = isPending
    ? 'Read the original submission before approving it for About Us.'
    : 'Review this public testimonial or hide it from About Us.';
  const moderationDescription = isPending
    ? 'Approve to show the testimonial on About Us, or keep it hidden.'
    : 'Hiding removes this testimonial from the public About Us.';

  return (
    <section className="flex flex-col gap-[19px]">
      <Link
        href={routes.adminTestimonials}
        className="flex w-fit items-center gap-[7px]"
      >
        <ArrowLeft
          aria-hidden="true"
          className="size-[14px] text-admin-red"
        />
        <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red">
          Testimonials
        </span>
      </Link>

      <div className="flex flex-col gap-3">
        <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
          {heading}
        </h1>
        <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
          {intro}
        </p>
      </div>

      <section className="flex gap-[15px]">
        <div className="flex min-w-0 flex-1 flex-col gap-[13px]">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Support through prayer
              </h2>
              <p className="font-switzer text-[18px] leading-[25px] text-[#2C2C2C]">
                {testimonial.quote}
              </p>
              <div className="flex flex-col gap-4 rounded-[7px] border border-admin-border bg-[#F5F1ED] p-[11px_13px]">
                <p className="font-switzer text-[12px] font-semibold leading-[17px] text-[#722F2F]">
                  Attribution
                </p>
                <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                  Display name: {authorName} · {verb} {formatDate(testimonial.createdAt)}
                </p>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="flex w-[320px] shrink-0 flex-col gap-[13px]">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Moderation
              </h2>
              <StatusBadge status={testimonial.status} />
              <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                {moderationDescription}
              </p>
              <div className="flex items-center gap-8">
                {isPending ? (
                  <form action={approveTestimonial}>
                    <input type="hidden" name="id" value={testimonial.id} />
                    <input
                      type="hidden"
                      name="next"
                      value={routes.adminTestimonialOutcome(testimonial.id)}
                    />
                    <button
                      type="submit"
                      className="flex items-center gap-2 rounded-[7px] bg-admin-red px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-white hover:bg-admin-red-dark"
                    >
                      Approve
                    </button>
                  </form>
                ) : (
                  <form action={hideTestimonial}>
                    <input type="hidden" name="id" value={testimonial.id} />
                    <input
                      type="hidden"
                      name="next"
                      value={routes.adminTestimonialOutcome(testimonial.id)}
                    />
                    <button
                      type="submit"
                      className="flex items-center gap-2 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:bg-admin-panel active:bg-admin-border"
                    >
                      Hide testimonial
                    </button>
                  </form>
                )}
              </div>
            </div>
          </SectionCard>
        </div>
      </section>
    </section>
  );
}
