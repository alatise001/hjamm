import { getAdminTestimonials } from '@/lib/adminTeam';
import TestimonialsList from '@/components/admin/testimonialsList';
import { requireUser } from '@/lib/auth';

export const metadata = {
  title: 'Testimonials | HJAMM Admin',
};

export const dynamic = 'force-dynamic';

export default async function TestimonialsPage() {
  await requireUser();
  const { pending, published } = await getAdminTestimonials();

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <TestimonialsList pending={pending} published={published} />
      </div>
    </main>
  );
}
