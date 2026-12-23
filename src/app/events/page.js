import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getPublicEvents } from '@/lib/data/public/events';
import { routes } from '@/routes';

const categoryLabels = {
  WORKSHOP: 'Workshop',
  RETREAT: 'Retreat',
  CONVENTION: 'Convention',
  YOUTH: 'Youth',
  LITURGICAL: 'Liturgy',
  PRAYER: 'Prayer',
};

function formatEventDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Africa/Lagos',
  }).format(new Date(date));
}

export const metadata = {
  title: 'Events | HJAMM',
};

export const dynamic = 'force-dynamic';

export default async function EventsPage({ searchParams }) {
  const params = await searchParams;
  const search = typeof params.search === 'string' ? params.search : '';
  const category = params.category || 'ALL';
  const page = Math.max(1, Number(params.page) || 1);

  const { entries, total, pageCount } = await getPublicEvents({
    page,
    limit: 12,
  });

  const filtered = entries.filter((event) => {
    const matchSearch =
      !search || event.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'ALL' || event.category === category;
    return matchSearch && matchCat;
  });

  return (
    <div className="w-full">
      <section className="pt-36 pb-16 px-9.25 md:pt-50 h-fit md:h-[80vh] bg-[url('/eventBg.png')] bg-cover bg-center flex flex-col gap-8 items-center bg-blend-overlay bg-black/50">
        <div className="h-[48px] w-[48px] md:h-[62px] md:w-[62px] rounded-full border-[1.3px] border-[#FFFFFF33] flex items-center justify-center">
          <svg className="text-[#D4AF37] h-6 md:h-9 md:w-9 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <div className="flex flex-col gap-5">
          <h1 className="text-[36px] md:text-[72px] text-white font-gambetta font-medium text-center tracking-[-2.4px]">
            Events, Workshop &amp; Retreats
          </h1>
          <p className="text-[#C9C6C6] italic text-[14px] md:text-[24px] font-light font-switzer text-center">
            &quot;Come away by yourselves to a deserted place and rest a while.&quot;
          </p>
        </div>
      </section>

      <section className="bg-[#F5F1ED4D] py-8 md:py-[70px] px-6 md:px-[48px] flex flex-col gap-7">
        <div className="flex flex-col gap-1">
          <p className="text-[#D4AF37] font-gambetta text-[12px] font-bold uppercase tracking-[3.5px] leading-20px">
            coming soon
          </p>
          <h2 className="text-[#2C2C2C] font-gambetta text-2xl lg:text-[48px] leading-10">
            Upcoming Events
          </h2>
        </div>

        <div className="mt-4 flex flex-col lg:flex-row lg:items-center lg:gap-4">
          <div className="relative mt-2 lg:mt-0 lg:w-[260px]">
            <Input
              value={search}
              placeholder="Search by event title"
              aria-label="Search by event title"
              className="h-[38px] rounded-[6px] border-[#E8E3DD] pl-9 pr-10 text-[12px] shadow-none w-full"
            />
          </div>
          <Link
            href="/admin/events/new"
            className="inline-flex h-[34px] w-fit items-center gap-2 rounded-[7px] bg-[#8B3A3A] px-[13px] py-[9px] font-switzer text-[13px] font-semibold text-white"
          >
            New event
          </Link>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-8 flex min-h-[138px] flex-col items-start justify-center px-[18px] py-6">
            <h2 className="font-gambetta text-[20px] font-medium leading-[22px] text-[#2C2C2C]">
              No matching events
            </h2>
            <p className="mt-2 font-switzer text-[12px] leading-[18px] text-[#4B5563]">
              Try a different title or category.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((event) => (
              <Link
                key={event.id}
                href={routes.eventsDetails(event.slug)}
                className="block rounded-[9px] border border-[#E8E3DD] bg-white overflow-hidden"
              >
                {event.bannerImageUrl ? (
                  <img
                    src={event.bannerImageUrl}
                    alt={event.title}
                    className="h-[160px] w-full object-cover"
                  />
                ) : (
                  <div className="h-[160px] w-full bg-[#F5F1ED] flex items-center justify-center">
                    <svg className="text-[#8B3A3A] size-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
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
            ))}
          </div>
        )}
        {pageCount > 1 && (
          <div className="mt-6 flex items-center justify-between">
              <Button
                asChild
                disabled={page === 1}
                variant="outline"
                className="h-9 rounded-[6px] border-[#E8E3DD] px-3 text-[12px] disabled:opacity-40"
              >
                <Link
                  href={`/events?${new URLSearchParams({ search, category, page: String(page - 1) }).toString()}`}
                >
                  Previous
                </Link>
              </Button>
              <span className="font-switzer text-[12px] text-[#4B5563]">
                Page {page} of {pageCount}
              </span>
              <Button
                asChild
                disabled={page === pageCount}
                variant="outline"
                className="h-9 rounded-[6px] border-[#E8E3DD] px-3 text-[12px] disabled:opacity-40"
              >
                <Link
                  href={`/events?${new URLSearchParams({ search, category, page: String(page + 1) }).toString()}`}
                >
                  Next
                </Link>
              </Button>
            </div>
          )}
        </section>
    </div>
  );
}
