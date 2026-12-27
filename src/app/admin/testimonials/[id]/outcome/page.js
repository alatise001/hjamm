import { notFound } from 'next/navigation';

import TestimonialActionResult from '@/components/admin/testimonialActionResult';
import { getAdminTestimonial } from '@/lib/adminTeam';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const testimonial = await getAdminTestimonial(id);

  return {
    title: testimonial
      ? 'Testimonial outcome | HJAMM Admin'
      : 'Testimonial not found',
  };
}

export default async function TestimonialOutcomePage({
  params,
  searchParams,
}) {
  await requireUser();
  const { id } = await params;
  const { notice = 'approved' } = await searchParams;
  const testimonial = await getAdminTestimonial(id);

  if (!testimonial) notFound();

  const isApproved = notice === 'approved';
  const heading = isApproved ? 'Testimonial approved' : 'Testimonial hidden';
  const description = isApproved
    ? 'The testimonial is no longer pending and is now visible on About Us.'
    : 'The testimonial has been hidden from About Us.';
  const statusLabel = isApproved ? 'Published' : 'Hidden';

  return (
    <TestimonialActionResult
      testimonial={testimonial}
      heading={heading}
      description={description}
      statusLabel={statusLabel}
    />
  );
}
