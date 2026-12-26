// Landing-page composition for the Figma home frame and its live data sections.
import HomeBooks from '@/components/homeBooks';
import HomeDonation from '@/components/homeDonation';
import HomeHero from '@/components/homeHero';
import HomeMinistries from '@/components/homeMinistries';
import HomePrayer from '@/components/homePrayer';
import HomeSchedule from '@/components/homeSchedule';
import HomeTestimonial from '@/components/homeTestimonial';
import HomeUpdates from '@/components/homeUpdates';
import HomeWelcome from '@/components/homeWelcome';
import MissionBlock from '@/components/missionBlock';

export default function HomePage({
  homeEvents,
  eventUpdates,
  ministries,
  books,
  settings,
  testimonial,
  selectedDate,
}) {
  return (
    <div className="w-full">
      <HomeHero />
      <HomeWelcome event={eventUpdates[0]} />
      <HomeSchedule events={homeEvents} selectedDate={selectedDate} />
      <HomeMinistries ministries={ministries} />
      <HomeUpdates events={eventUpdates} />
      <HomePrayer />
      <section id="mission" className="bg-[#F5F1ED] px-6 py-16 md:px-12 md:py-24">
        <MissionBlock ministries={ministries} />
      </section>
      <HomeTestimonial testimonial={testimonial} />
      <HomeBooks books={books} />
      <HomeDonation donateUrl={settings.donateUrl} />
    </div>
  );
}
