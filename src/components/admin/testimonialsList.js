import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { formatDate } from '@/lib/date';
import { routes } from '@/routes';
import SectionCard from '@/components/admin/sectionCard';
import EmptyState from '@/components/admin/emptyState';

function TestimonialStatusBadge({ status }) {
  return (
    <span className="inline-flex w-fit items-center rounded-full bg-[#F7EFDB] px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] tracking-[0.1em] text-[#765318]">
      {status === 'PENDING' ? 'Pending' : 'Published'}
    </span>
  );
}

function TestimonialCard({ testimonial }) {
  const isPending = testimonial.status === 'PENDING';
  const verb = isPending ? 'Received' : 'Published';

  return (
    <div className="flex items-center gap-[12px] py-[5px]">
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <p className="font-switzer text-[14px] font-semibold leading-[19px] text-[#2C2C2C]">
          {testimonial.quote}
        </p>
        <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
          {verb} {formatDate(testimonial.createdAt)} · Display name:{' '}
          {testimonial.authorRole || 'Anonymous'}
        </p>
      </div>
      <TestimonialStatusBadge status={testimonial.status} />
      <Link
        href={routes.adminReviewTestimonial(testimonial.id)}
        className="flex items-center gap-2 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:bg-admin-panel active:bg-admin-border"
      >
        {isPending ? 'Review testimonial' : 'Manage testimonial'}
      </Link>
    </div>
  );
}

function TestimonialList({ testimonials, emptyTitle, emptyDescription }) {
  if (testimonials.length === 0) {
    return (
      <EmptyState title={emptyTitle} description={emptyDescription} />
    );
  }

  return (
    <div className="flex flex-col">
      {testimonials.map((testimonial) => (
        <div key={testimonial.id}>
          <TestimonialCard testimonial={testimonial} />
          <div className="h-px w-full bg-[#E8E3DD]" />
        </div>
      ))}
    </div>
  );
}

export default function TestimonialsList({ pending, published }) {
  return (
    <section className="flex flex-col gap-[19px]">
      <Link
        href={routes.adminTeam}
        className="flex w-fit items-center gap-[7px]"
      >
        <ArrowLeft
          aria-hidden="true"
          className="size-[14px] text-admin-red"
        />
        <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red">
          Team and testimonials
        </span>
      </Link>

      <div className="flex flex-col gap-3">
        <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
          Testimonials
        </h1>
        <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
          Review new testimonials or hide ones that are already public.
        </p>
      </div>

      <SectionCard className="p-[15px_17px]">
        <div className="flex flex-col gap-12">
          <div className="flex flex-col gap-3">
            <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
              Pending review
            </h2>
            <p className="font-switzer text-[13px] leading-[18px] text-[#4B5563]">
              Testimonials awaiting a moderation decision.
            </p>
          </div>

          <div className="h-px w-full bg-[#E8E3DD]" />

          <TestimonialList
            testimonials={pending}
            emptyTitle="No pending testimonials"
            emptyDescription="All submitted testimonials have been moderated."
          />
        </div>
      </SectionCard>

      <SectionCard className="p-[15px_17px]">
        <div className="flex flex-col gap-12">
          <div className="flex flex-col gap-3">
            <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
              Published
            </h2>
            <p className="font-switzer text-[13px] leading-[18px] text-[#4B5563]">
              Testimonials currently shown on About Us.
            </p>
          </div>

          <div className="h-px w-full bg-[#E8E3DD]" />

          <TestimonialList
            testimonials={published}
            emptyTitle="No published testimonials"
            emptyDescription="Approved testimonials will appear here."
          />
        </div>
      </SectionCard>
    </section>
  );
}
