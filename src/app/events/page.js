import Link from 'next/link';
import Image from 'next/image';
import { CalendarDays, ImageIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  EditorialReveal,
  HeroStagger,
  HeroStaggerItem,
  HoverLift,
  StaggerGrid,
  StaggerItem,
} from '@/components/motionPrimitives';
import { getPublicEvents } from '@/lib/data/public/events';
import { routes } from '@/routes';
import { EVENT_CATEGORIES } from '@/lib/eventConstants';
import { formatEventDate } from '@/lib/date';

const categoryLabels = Object.fromEntries(
  EVENT_CATEGORIES.map((cat) => [cat.value, cat.label])
);

export const metadata = {
  title: 'Events | HJAMM',
};

export const dynamic = 'force-dynamic';

export default async function EventsPage({ searchParams }) {
  const params = await searchParams;
  const search = typeof params.search === 'string' ? params.search : '';
  const category = EVENT_CATEGORIES.some(
    ({ value }) => value === params.category
  )
    ? params.category
    : 'ALL';
  const page = Math.max(1, Number(params.page) || 1);

  const { entries, total, pageCount } = await getPublicEvents({
    page,
    limit: 12,
    search,
    category,
  });

  return (
    <div className="w-full">
      <section className="pt-36 pb-16 px-9.25 md:pt-50 h-fit md:h-[80vh] bg-[url('/eventBg.jpg')] bg-cover bg-center flex flex-col gap-8 items-center bg-blend-overlay bg-black/50">
        <HeroStagger className="flex flex-col gap-8 items-center w-full">
          <HeroStaggerItem y={12}>
            <div className="h-[48px] w-[48px] md:h-[62px] md:w-[62px] rounded-full border-[1.3px] border-[#FFFFFF33] flex items-center justify-center">
              <CalendarDays
                aria-hidden="true"
                className="h-6 w-6 text-[#D4AF37] md:h-9 md:w-9"
              />
            </div>
          </HeroStaggerItem>
          <HeroStaggerItem y={20} className="flex flex-col gap-5">
            <h1 className="text-[36px] md:text-[72px] text-white font-gambetta font-medium text-center tracking-[-2.4px]">
              Events, Workshop &amp; Retreats
            </h1>
            <p className="text-[#C9C6C6] italic text-[14px] md:text-[24px] font-light font-switzer text-center">
              &quot;Come away by yourselves to a deserted place and rest a
              while.&quot;
            </p>
          </HeroStaggerItem>
        </HeroStagger>
      </section>

      <section className="bg-[#F5F1ED4D] py-8 md:py-[70px] px-6 md:px-[48px] flex flex-col gap-7">
        <EditorialReveal className="flex flex-col gap-1">
          <p className="text-[#D4AF37] font-gambetta text-[12px] font-bold uppercase tracking-[3.5px] leading-20px">
            coming soon
          </p>
          <h2 className="text-[#2C2C2C] font-gambetta text-2xl lg:text-[48px] leading-10">
            Upcoming Events
          </h2>
        </EditorialReveal>

        <form className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px_auto]">
          <div className="relative">
            <Input
              name="search"
              defaultValue={search}
              placeholder="Search by event title"
              aria-label="Search by event title"
              className="h-[38px] rounded-[6px] border-[#E8E3DD] pl-9 pr-10 text-[12px] shadow-none w-full"
            />
          </div>
          <label>
            <span className="sr-only">Event category</span>
            <select
              name="category"
              defaultValue={category}
              className="h-[38px] w-full rounded-[6px] border border-[#E8E3DD] bg-white px-3 font-switzer text-[12px] text-[#2C2C2C]"
            >
              <option value="ALL">All categories</option>
              {EVENT_CATEGORIES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" size="sm" className="normal-case">
            Find events
          </Button>
        </form>

        {entries.length === 0 ? (
          <div className="mt-8 flex min-h-[138px] flex-col items-start justify-center px-[18px] py-6">
            <h2 className="font-gambetta text-[20px] font-medium leading-[22px] text-[#2C2C2C]">
              No matching events
            </h2>
            <p className="mt-2 font-switzer text-[12px] leading-[18px] text-[#4B5563]">
              Try a different title or category.
            </p>
          </div>
        ) : (
          <StaggerGrid className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {entries.map((event) => (
              <StaggerItem key={event.id}>
                <HoverLift>
                  <Link
                    href={routes.eventsDetails(event.slug)}
                    className="block rounded-[9px] border border-[#E8E3DD] bg-white overflow-hidden"
                  >
                    {event.bannerImageUrl ? (
                      <div className="relative h-[160px] w-full">
                        <Image
                          src={event.bannerImageUrl}
                          alt={event.title}
                          fill
                          unoptimized
                          className="object-cover"
                          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        />
                      </div>
                    ) : (
                      <div className="h-[160px] w-full bg-[#F5F1ED] flex items-center justify-center">
                        <ImageIcon
                          aria-hidden="true"
                          className="size-8 text-[#8B3A3A]"
                        />
                      </div>
                    )}
                    <div className="p-4">
                      <p className="font-switzer text-[11px] font-semibold uppercase tracking-[1px] text-[#8B3A3A]">
                        {categoryLabels[event.category]}
                      </p>
                      <h3 className="font-gambetta text-[16px] font-medium leading-[22px] text-[#2C2C2C] mt-1">
                        {event.title}
                      </h3>
                      <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563] mt-1">
                        {formatEventDate(event.startDate)}
                      </p>
                      {event.venue && (
                        <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563] mt-1">
                          {event.venue}
                        </p>
                      )}
                    </div>
                  </Link>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
        {pageCount > 1 && (
          <div className="mt-6 flex items-center justify-between">
            {page > 1 ? (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/events?${new URLSearchParams({ search, category, page: String(page - 1) }).toString()}`}
                >
                  Previous
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                Previous
              </Button>
            )}
            <span className="font-switzer text-[12px] text-[#4B5563]">
              {total} event{total === 1 ? '' : 's'} · Page {page} of {pageCount}
            </span>
            {page < pageCount ? (
              <Button asChild variant="outline" size="sm">
                <Link
                  href={`/events?${new URLSearchParams({ search, category, page: String(page + 1) }).toString()}`}
                >
                  Next
                </Link>
              </Button>
            ) : (
              <Button variant="outline" size="sm" disabled>
                Next
              </Button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
