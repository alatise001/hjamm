import HomePage from '@/components/homePage';
import { currentScheduleDate } from '@/lib/date';
import { getPublicBooks, getPublicTestimonials } from '@/lib/data/public/content';
import { getHomeEventCards } from '@/lib/data/public/events';
import { getPublicScheduleEntries } from '@/lib/data/public/livePrayer';
import { getPublicMinistries } from '@/lib/data/public/ministries';
import { getPublicSiteSettings } from '@/lib/data/public/settings';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }) {
  const params = await searchParams;
  const selectedDate =
    /^\d{4}-\d{2}-\d{2}$/.test(params.date ?? '')
      ? params.date
      : currentScheduleDate();
  const [
    homeEvents,
    eventUpdates,
    ministries,
    books,
    settings,
    testimonials,
  ] = await Promise.all([
    getPublicScheduleEntries({ count: 4, selectedDate }),
    getHomeEventCards({ count: 3 }),
    getPublicMinistries(),
    getPublicBooks(),
    getPublicSiteSettings(),
    getPublicTestimonials(),
  ]);

  return (
    <HomePage
      homeEvents={homeEvents}
      eventUpdates={eventUpdates}
      ministries={ministries}
      books={books}
      settings={settings}
      testimonial={testimonials[0]}
      selectedDate={selectedDate}
    />
  );
}
