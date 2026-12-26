import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { formatDate } from '@/lib/date';
import { routes } from '@/routes';
import EmptyState from '@/components/admin/emptyState';
import SectionCard from '@/components/admin/sectionCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

function TestimonialList({ testimonials, emptyTitle, emptyDescription, status }) {
  if (testimonials.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }
  return (
    <div className="divide-y divide-admin-border">
      {testimonials.map((testimonial) => (
        <div
          key={testimonial.id}
          className="flex flex-col gap-3 px-[17px] py-3 sm:flex-row sm:items-center"
        >
          <div className="min-w-0 flex-1">
            <p className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
              {testimonial.quote}
            </p>
            <p className="mt-1 font-switzer text-[11px] leading-[15px] text-admin-muted">
              {status === 'pending' ? 'Received' : 'Published'}{' '}
              {formatDate(testimonial.createdAt)} · {testimonial.authorName}
              {testimonial.authorRole ? ` · ${testimonial.authorRole}` : ''}
            </p>
          </div>
          <Badge
            variant="outline"
            className={`w-fit rounded-full border-transparent px-3 py-[3px] font-switzer text-[11px] font-semibold ${
              status === 'pending'
                ? 'bg-admin-draft-bg text-admin-draft-text'
                : 'bg-admin-success-bg text-admin-success-text'
            }`}
          >
            {status === 'pending' ? 'Pending' : 'Published'}
          </Badge>
          <Button asChild variant="admin-outline" size="sm">
            <Link href={routes.adminReviewTestimonial(testimonial.id)}>
              {status === 'pending'
                ? 'Review testimonial'
                : 'Manage testimonial'}
            </Link>
          </Button>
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
        className="inline-flex w-fit items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Team and testimonials
      </Link>
      <div>
        <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
          Testimonials
        </h1>
        <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
          Review new testimonials or hide ones that are already public.
        </p>
      </div>
      <SectionCard className="overflow-hidden py-0">
        <div className="border-b border-admin-border px-[17px] py-[15px]">
          <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
            Pending review
          </h2>
          <p className="mt-1 font-switzer text-[12px] text-admin-muted">
            Testimonials awaiting a moderation decision.
          </p>
        </div>
        <TestimonialList
          testimonials={pending}
          status="pending"
          emptyTitle="No pending testimonials"
          emptyDescription="All submitted testimonials have been moderated."
        />
      </SectionCard>
      <SectionCard className="overflow-hidden py-0">
        <div className="border-b border-admin-border px-[17px] py-[15px]">
          <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
            Published
          </h2>
          <p className="mt-1 font-switzer text-[12px] text-admin-muted">
            Testimonials currently shown on About Us.
          </p>
        </div>
        <TestimonialList
          testimonials={published}
          status="published"
          emptyTitle="No published testimonials"
          emptyDescription="Approved testimonials will appear here."
        />
      </SectionCard>
    </section>
  );
}
