'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { formatDate } from '@/lib/date';
import { routes } from '@/routes';
import { approveTestimonial, hideTestimonial } from '@/lib/adminTeamActions';
import SectionCard from '@/components/admin/sectionCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

function StatusBadge({ status }) {
  return (
    <Badge
      variant="outline"
      className="w-fit rounded-full border-transparent bg-admin-draft-bg px-3 py-[3px] font-switzer text-[11px] font-semibold text-admin-draft-text"
    >
      {status === 'PENDING' ? 'Pending' : 'Published'}
    </Badge>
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
        <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
          {heading}
        </h1>
        <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
          {intro}
        </p>
      </div>

      <section className="flex flex-col gap-[15px] lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-[13px]">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Support through prayer
              </h2>
              <p className="font-switzer text-[18px] leading-[25px] text-admin-ink">
                {testimonial.quote}
              </p>
              <div className="flex flex-col gap-4 rounded-[7px] border border-admin-border bg-admin-panel p-[11px_13px]">
                <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red-dark">
                  Attribution
                </p>
                <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Display name: {authorName} · {verb} {formatDate(testimonial.createdAt)}
                </p>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-[13px] lg:w-[292px]">
          <SectionCard className="p-[15px_17px]">
            <div className="flex flex-col gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Moderation
              </h2>
              <StatusBadge status={testimonial.status} />
              <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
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
                    <Button type="submit" variant="admin" size="sm">
                      Approve
                    </Button>
                  </form>
                ) : (
                  <form action={hideTestimonial}>
                    <input type="hidden" name="id" value={testimonial.id} />
                    <input
                      type="hidden"
                      name="next"
                      value={routes.adminTestimonialOutcome(testimonial.id)}
                    />
                    <Button type="submit" variant="admin-outline" size="sm">
                      Hide testimonial
                    </Button>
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
