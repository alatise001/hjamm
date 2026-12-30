// Figma-matched ministry updates section; renders published event records.
import Link from 'next/link';
import { ArrowRight, CirclePlay } from 'lucide-react';

import NewsBlock from '@/components/newsBlock';
import {
  EditorialDivider,
  EditorialReveal,
  HoverLift,
  StaggerGrid,
  StaggerItem,
} from '@/components/motionPrimitives';
import { Button } from '@/components/ui/button';
import { EVENT_CATEGORIES } from '@/lib/eventConstants';
import { routes } from '@/routes';

export default function HomeUpdates({ events }) {
  return (
    <section className="bg-[#F5F1ED] px-6 py-16 md:px-12 md:py-24">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-12">
        <EditorialReveal className="mx-auto flex max-w-[720px] flex-col items-center gap-4 text-center">
          <p className="flex items-center gap-3 font-switzer text-[12px] font-bold uppercase tracking-[3.6px] text-[#8B3A3A]">
            <CirclePlay aria-hidden="true" className="size-6" />
            News &amp; Updates
          </p>
          <h2 className="font-gambetta text-[32px] font-medium tracking-[-0.36px] text-[#2C2C2C] md:text-[36px]">
            Ministry Updates &amp; Announcements
          </h2>
          <p className="font-switzer text-[16px] leading-7 text-[#4B5563] md:text-[18px]">
            Stay connected with the latest liturgical events, community growth,
            and upcoming gatherings within our chapel.
          </p>
          <EditorialDivider className="h-px w-24 bg-[#D4AF37]" />
        </EditorialReveal>
        <StaggerGrid className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <StaggerItem key={event.id}>
              <HoverLift>
                <NewsBlock
                  type={
                    EVENT_CATEGORIES.find(
                      (category) => category.value === event.category,
                    )?.label || 'Ministry update'
                  }
                  name={event.title}
                  description={
                    event.summary ||
                    event.description ||
                    'View this event for complete details.'
                  }
                  img={event.bannerImageUrl || '/figma-home/hero.png'}
                  route={routes.eventsDetails(event.slug)}
                />
              </HoverLift>
            </StaggerItem>
          ))}
        </StaggerGrid>
        <EditorialReveal delay={0.1} className="self-center">
          <Button asChild className="rounded-[10px]">
            <Link href={routes.events}>
              See All
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </EditorialReveal>
      </div>
    </section>
  );
}
