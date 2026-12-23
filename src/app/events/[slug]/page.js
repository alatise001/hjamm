import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Calendar, Clock, Cross, DollarSign, MapPin, UsersRound } from 'lucide-react';
import { getPublicEvent } from '@/lib/data/public/events';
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

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = await getPublicEvent(slug);
  return {
    title: event ? `${event.title} | HJAMM` : 'Event not found',
  };
}

export default async function EventDetailsPage({ params }) {
  const { slug } = await params;
  const event = await getPublicEvent(slug);
  if (!event) notFound();

  const endOrStart = event.endDate ?? event.startDate;
  const cost = event.fee != null
    ? `$${Number(event.fee).toFixed(2)} ${event.fee === 0 ? 'free' : '/ person'}`
    : 'Free';

  return (
    <div className="pt-[100px] lg:pt-[163px]">
      <section className="flex gap-4 px-6 md:px-12 py-4 font-medium text-[10px] lg:text-[14px] uppercase font-switzer">
        <ArrowLeft className="h-3.5 w-3.5 text-[#ADB5BD]" />
        <p className="text-[#ADB5BD]">Events &amp; Retreats</p>
        <p className="text-[#ADB5BD]">/</p>
        <p className="text-[#8B3A3A]">{event.title}</p>
      </section>

      <section className="flex flex-col gap-8 lg:gap-16 px-6 md:px-12">
        <h1 className="font-gambetta text-[#2C2C2C] text-[24px] lg:text-[48px] font-medium tracking-[-0.48px]">
          {event.title}
        </h1>

        <div>
          {event.bannerImageUrl ? (
            <img
              src={event.bannerImageUrl}
              alt={event.title}
              className="h-[60vh] lg:h-[773px] w-full object-cover"
            />
          ) : (
            <div className="h-[60vh] lg:h-[773px] w-full bg-[#F5F1ED] flex items-center justify-center">
              <svg className="text-[#8B3A3A] size-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}

          <div className="flex flex-col gap-4 bg-[#F5F1ED] lg:gap-8 px-8 lg:px-16 lg:py-8.5 py-4">
            <div className="flex items-center gap-2 text-[#8B3A3A] text-[10px] lg:text-[18px] font-bold font-switzer">
              <Calendar className="h-3.5 w-3.5" />
              <p>{formatEventDate(event.startDate)}</p>
            </div>

            <h2 className="text-[#2C2C2C] text-[24px] lg:text-[36px] font-gambetta tracking-[-0.24px]">
              {event.title}: {event.summary || ''}
            </h2>

            <div className="flex justify-between gap-4">
              <div className="flex flex-col justify-center items-center w-fit gap-1">
                <Clock className="h-4 w-4 md:h-5.25 md:w-5.25 text-[#D4AF37]" />
                <p className="text-[#6B7280] font-medium text-[8px] md:text-[10px] font-switzer uppercase tracking-[1px]">Duration</p>
                <p className="text-[#2C2C2C] text-[10px] md:text-[12px] font-semibold font-switzer">
                  {event.endDate ? 'Multi-day' : 'Single day'}
                </p>
              </div>
              <div className="flex flex-col justify-center items-center w-fit gap-1">
                <UsersRound className="h-4 w-4 md:h-5.25 md:w-5.25 text-[#D4AF37]" />
                <p className="text-[#6B7280] font-medium text-[8px] md:text-[10px] font-switzer uppercase tracking-[1px]">Capacity</p>
                <p className="text-[#2C2C2C] text-[10px] md:text-[12px] font-semibold font-switzer">
                  {event.capacity != null ? event.capacity : 'Limited'}
                </p>
              </div>
              <div className="flex flex-col justify-center items-center w-fit gap-1">
                <DollarSign className="h-4 w-4 md:h-5.25 md:w-5.25 text-[#D4AF37]" />
                <p className="text-[#6B7280] font-medium text-[8px] md:text-[10px] font-switzer uppercase tracking-[1px]">Cost</p>
                <p className="text-[#2C2C2C] text-[10px] md:text-[12px] font-semibold font-switzer">{cost}</p>
              </div>
              <div className="flex flex-col justify-center items-center w-fit gap-1">
                <MapPin className="h-4 w-4 md:h-5.25 md:w-5.25 text-[#D4AF37]" />
                <p className="text-[#6B7280] font-medium text-[8px] md:text-[10px] font-switzer uppercase tracking-[1px]">Location</p>
                <p className="text-[#2C2C2C] text-[10px] md:text-[12px] font-semibold font-switzer">
                  {event.venue || 'To be confirmed'}
                </p>
              </div>
            </div>

            <p className="font-gambetta inline-block text-[12px] lg:text-[18px] leading-[29px] text-[#4B5563]">
              {event.description}
            </p>

            <div className="h-[1.3px] w-full self-center bg-[#8B3A3A1A] my-4" />

            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-1.5">
              <div className="flex flex-col gap-1.5">
                <p className="text-[#9CA3AF] font-gambetta uppercase tracking-[1.2px] text-[10px] lg:text-[12px]">
                  Registration Fee
                </p>
                <p className="text-[#8B3A3A] font-switzer font-semibold text-[24px] leading-9">
                  {cost}
                </p>
              </div>
              {event.registrationUrl ? (
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="Button h-12.5 w-full md:w-fit text-[14px] lg:text-[14px] font-semibold tracking-[1.4px] mt-[24px] rounded-[7px] border border-[#8B3A3A] bg-[#8B3A3A] px-[13px] text-white"
                >
                  Register Now
                </a>
              ) : (
                <Button className="h-12.5 w-full md:w-fit text-[14px] lg:text-[14px] font-semibold tracking-[1.4px] mt-[24px]">
                  Register Now
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#8B3A3A] w-full py-8 lg:py-24 lg:px-46.25 px-6 flex flex-col gap-5 md:gap-10">
        <h2 className="text-white text-[24px] lg:text-[48px] italic font-gambetta leading-10 text-center">
          Commit to the Encounter
        </h2>
        <div className="flex flex-col md:flex-row md:justify-center gap-6 lg:gap-8">
          <Button className="bg-white h-[52px] md:w-fit tracking-[1.4px] text-[#8B3A3A] w-full">
            REGISTER NOW
          </Button>
          <Button variant="outline" className="h-13 md:w-fit tracking-[1.4px] lg:gap-8 w-full">
            <ArrowRight className="h-5 w-5 lg:h-6 lg:w-6" />
            VIEW ALL EVENTS
          </Button>
        </div>
      </section>

      <section className="bg-white w-full py-8 px-6 md:px-11.5 flex flex-col gap-6 md:gap-12.5">
        <div className="text-center flex flex-col gap-3">
          <p className="text-[#D4AF37] text-left font-gambetta text-[12px] font-bold uppercase tracking-[3.5px] leading-20px">
            FURTHER EXPLORATION
          </p>
          <div className="flex items-center justify-between gap-5 md:gap-12.5">
            <h2 className="text-[#2C2C2C] font-gambetta text-2xl md:text-[32px]">Other Upcoming Events</h2>
            <div className="flex items-center text-[#8B3A3A]">
              <Link href={routes.events} className="flex items-center gap-2">
                <p className="text-[10px] font-switzer lg:text-[12px]">ALL EVENTS</p>
                <ArrowRight className="h-3 w-3 lg:h-6 lg:w-6" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
