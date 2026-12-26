import Link from 'next/link';

import { routes } from '@/routes';
import SectionCard from '@/components/admin/sectionCard';
import { Button } from '@/components/ui/button';

// Figma-aligned result after approving or hiding a testimonial.
export default function TestimonialActionResult({
  testimonial,
  heading,
  description,
  statusLabel,
}) {
  return (
    <main className="px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1020px]">
        <SectionCard className="gap-[18px] p-6">
          <section
            role="status"
            className="rounded-[7px] bg-admin-success-bg px-[14px] py-3 text-admin-success-text"
          >
            <h1 className="font-gambetta text-[24px] font-medium leading-[33px]">
              {heading}
            </h1>
            <p className="mt-1 font-switzer text-[13px] leading-[18px]">
              {description}
            </p>
          </section>

          <dl className="grid gap-6 sm:grid-cols-2">
            <div className="min-w-0">
              <dt className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-muted">
                Record
              </dt>
              <dd className="mt-1 truncate font-switzer text-[16px] font-semibold leading-[22px] text-admin-ink">
                {testimonial.quote}
              </dd>
            </div>
            <div>
              <dt className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-muted">
                Status after action
              </dt>
              <dd className="mt-1 font-switzer text-[16px] font-semibold leading-[22px] text-admin-ink">
                {statusLabel}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <Button asChild variant="admin" size="sm">
              <Link href={routes.adminTeam}>
                Back to team and testimonials
              </Link>
            </Button>
            <Button asChild variant="admin-outline" size="sm">
              <Link href={routes.adminTestimonials}>
                View updated testimonials
              </Link>
            </Button>
          </div>
        </SectionCard>

        <p className="mt-[19px] rounded-[7px] bg-admin-panel px-[14px] py-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
          Moderation changes are saved immediately and reflected across the
          public About Us page.
        </p>
      </div>
    </main>
  );
}
