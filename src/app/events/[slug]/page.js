import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  EditorialDivider,
  EditorialMaskReveal,
  EditorialReveal,
  HoverLift,
  QuoteReveal,
  StaggerGrid,
  StaggerItem,
} from '@/components/motionPrimitives';
import { ArrowLeft, ArrowRight, Calendar, Clock, DollarSign, ImageIcon, MapPin, UsersRound } from 'lucide-react';
import { getPublicEvent, getPublicEvents } from '@/lib/data/public/events';
import { routes } from '@/routes';
import { formatEventDate } from '@/lib/date';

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
  const { entries } = await getPublicEvents({ limit: 4 });
  const relatedEvents = entries
    .filter((candidate) => candidate.id !== event.id)
    .slice(0, 3);

  const cost =
    event.fee != null && Number(event.fee) > 0
      ? new Intl.NumberFormat('en-NG', {
          style: 'currency',
          currency: event.currency || 'NGN',
          maximumFractionDigits: 2,
        }).format(Number(event.fee))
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
        <EditorialReveal>
          <h1 className="font-gambetta text-[#2C2C2C] text-[24px] lg:text-[48px] font-medium tracking-[-0.48px]">
            {event.title}
          </h1>
        </EditorialReveal>

        <div>
          <EditorialMaskReveal>
            {event.bannerImageUrl ? (
              <div className="relative h-[60vh] w-full lg:h-[773px]">
                <Image
                  src={event.bannerImageUrl}
                  alt={event.title}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="100vw"
                />
              </div>
            ) : (
              <div className="h-[60vh] lg:h-[773px] w-full bg-[#F5F1ED] flex items-center justify-center">
                <ImageIcon aria-hidden="true" className="size-12 text-[#8B3A3A]" />
              </div>
            )}
          </EditorialMaskReveal>

          <EditorialReveal delay={0.08} className="flex flex-col gap-4 bg-[#F5F1ED] lg:gap-8 px-8 lg:px-16 lg:py-8.5 py-4">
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

            <EditorialDivider origin="left" className="h-[1.3px] w-full self-center bg-[#8B3A3A1A] my-4" />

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
                <Button asChild className="mt-6 h-12 w-full md:w-fit">
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Register Now
                  </a>
                </Button>
              ) : (
                <Button disabled className="mt-6 h-12 w-full md:w-fit">
                  Registration not open
                </Button>
              )}
            </div>
          </EditorialReveal>
        </div>
      </section>

      <section className="bg-[#8B3A3A] w-full py-8 lg:py-24 lg:px-46.25 px-6 flex flex-col gap-5 md:gap-10">
        <QuoteReveal>
          <h2 className="text-white text-[24px] lg:text-[48px] italic font-gambetta leading-10 text-center">
            Commit to the Encounter
          </h2>
        </QuoteReveal>
        <EditorialReveal delay={0.08} className="flex flex-col md:flex-row md:justify-center gap-6 lg:gap-8">
          {event.registrationUrl ? (
            <Button asChild className="h-[52px] w-full bg-white text-[#8B3A3A] md:w-fit">
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Register now
              </a>
            </Button>
          ) : (
            <Button
              disabled
              className="h-[52px] w-full bg-white text-[#8B3A3A] md:w-fit"
            >
              Registration not open
            </Button>
          )}
          <Button
            asChild
            variant="outline"
            className="h-13 w-full tracking-[1.4px] md:w-fit lg:gap-8"
          >
            <Link href={routes.events}>
              <ArrowRight className="h-5 w-5 lg:h-6 lg:w-6" />
              View all events
            </Link>
          </Button>
        </EditorialReveal>
      </section>

      <section className="bg-white w-full py-8 px-6 md:px-11.5 flex flex-col gap-6 md:gap-12.5">
        <EditorialReveal className="text-center flex flex-col gap-3">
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
        </EditorialReveal>
        {relatedEvents.length > 0 && (
          <StaggerGrid className="grid gap-4 md:grid-cols-3">
            {relatedEvents.map((related) => (
              <StaggerItem key={related.id}>
                <HoverLift>
                  <Link
                    href={routes.eventsDetails(related.slug)}
                    className="block overflow-hidden rounded-[9px] border border-[#E8E3DD] bg-white"
                  >
                    {related.bannerImageUrl ? (
                      <div className="relative h-40">
                        <Image
                          src={related.bannerImageUrl}
                          alt={related.title}
                          fill
                          unoptimized
                          className="object-cover"
                          sizes="(min-width: 768px) 33vw, 100vw"
                        />
                      </div>
                    ) : (
                      <div className="flex h-40 items-center justify-center bg-[#F5F1ED]">
                        <ImageIcon
                          aria-hidden="true"
                          className="size-8 text-[#8B3A3A]"
                        />
                      </div>
                    )}
                    <div className="p-4">
                      <h3 className="font-gambetta text-[18px] text-[#2C2C2C]">
                        {related.title}
                      </h3>
                      <p className="mt-1 font-switzer text-[12px] text-[#4B5563]">
                        {formatEventDate(related.startDate)}
                      </p>
                    </div>
                  </Link>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </section>
    </div>
  );
}
