// Figma-matched donation section; accepts the configured public donation URL.
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { EditorialReveal, ParallaxLayer } from '@/components/motionPrimitives';

export default function HomeDonation({ donateUrl }) {
  return (
    <section className="relative overflow-hidden bg-[#8B3A3A] px-6 py-16 text-center md:px-12 md:py-24">
      <ParallaxLayer speed={18} className="pointer-events-none absolute -inset-y-6 inset-x-0">
        <Image
          src="/figma-home/donation-pattern.png"
          alt=""
          fill
          unoptimized
          className="object-cover opacity-10"
          sizes="100vw"
        />
        <Image
          src="/figma-home/donation-ornament.svg"
          alt=""
          fill
          className="object-cover opacity-10"
          sizes="100vw"
        />
      </ParallaxLayer>
      <EditorialReveal className="relative mx-auto flex max-w-[896px] flex-col items-center gap-8">
        <h2 className="font-gambetta text-[36px] font-medium leading-[1.1] tracking-[-0.48px] text-white md:text-[48px]">
          Help Us Keep the Sanctuary Light
          <br className="hidden md:block" /> Burning
        </h2>
        <p className="max-w-[780px] font-switzer text-[16px] font-light leading-7 text-white/90 md:text-[20px]">
          As a non-profit ministry, we rely on the generous stewardship of our
          community to maintain the prayer chapel, support our live streams, and
          expand our mission of healing and encounter.
        </p>
        <div className="flex w-full flex-col justify-center gap-6 pt-4 sm:flex-row">
          <Button
            asChild={Boolean(donateUrl)}
            disabled={!donateUrl}
            className="h-auto bg-white px-12 py-5 text-[18px] text-[#8B3A3A] normal-case"
          >
            {donateUrl ? (
              <a href={donateUrl} target="_blank" rel="noreferrer">
                Make a One-Time Gift
                <ArrowRight aria-hidden="true" />
              </a>
            ) : (
              'Make a One-Time Gift'
            )}
          </Button>
          <Button
            asChild={Boolean(donateUrl)}
            disabled={!donateUrl}
            variant="outline"
            className="h-auto border-white px-12 py-5 text-[18px] normal-case"
          >
            {donateUrl ? (
              <a href={donateUrl} target="_blank" rel="noreferrer">
                Become a Monthly Sustainer
              </a>
            ) : (
              'Become a Monthly Sustainer'
            )}
          </Button>
        </div>
        <p className="pt-2 font-switzer text-[14px] italic text-white/70">
          All gifts are tax-deductible. Thank you for your faithful support.
        </p>
      </EditorialReveal>
    </section>
  );
}
