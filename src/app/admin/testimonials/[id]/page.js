import { notFound } from 'next/navigation';

import { routes } from '@/routes';
import { getAdminTestimonial } from '@/lib/adminTeam';
import ReviewTestimonialForm from '@/components/admin/reviewTestimonialForm';
import { requireUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function ReviewTestimonialPage({ params }) {
  await requireUser();
  const { id } = await params;
  const testimonial = await getAdminTestimonial(id);

  if (!testimonial) notFound();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <ReviewTestimonialForm testimonial={testimonial} />
      </div>
    </main>
  );
}
