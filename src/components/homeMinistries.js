// Figma-matched ministries section; renders the first visible ministry records.
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import MinistriesBlock from '@/components/ministriesBlock';
import {
  EditorialDivider,
  EditorialReveal,
  HoverLift,
  StaggerGrid,
  StaggerItem,
} from '@/components/motionPrimitives';
import { Button } from '@/components/ui/button';
import { routes } from '@/routes';

export default function HomeMinistries({ ministries }) {
  return (
    <section className="bg-white px-6 py-16 md:px-12 md:py-24">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-12">
        <EditorialReveal className="flex flex-col items-center gap-5 text-center">
          <h2 className="font-gambetta text-[32px] font-medium tracking-[-0.36px] text-[#2C2C2C]">
            Our Ministries
          </h2>
          <EditorialDivider className="h-0.5 w-24 bg-[#D4AF37]" />
        </EditorialReveal>
        <StaggerGrid className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {ministries.slice(0, 3).map((ministry) => (
            <StaggerItem key={ministry.id}>
              <HoverLift>
                <MinistriesBlock
                  name={ministry.name}
                  description={ministry.description}
                  img={ministry.imageUrl || '/missionBg.png'}
                  slug={ministry.slug}
                />
              </HoverLift>
            </StaggerItem>
          ))}
        </StaggerGrid>
        <EditorialReveal delay={0.1} className="self-center">
          <Button asChild className="rounded-[10px]">
            <Link href={routes.ministries}>
              See All Ministries
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </EditorialReveal>
      </div>
    </section>
  );
}
