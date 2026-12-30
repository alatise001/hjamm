// Figma-matched landing hero; provides the primary prayer and request actions.
import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  HeroStagger,
  HeroStaggerItem,
  ParallaxLayer,
} from '@/components/motionPrimitives';
import { routes } from '@/routes';

export default function HomeHero() {
  return (
    <section className="relative flex min-h-[100vh] items-center justify-center overflow-hidden bg-black px-6 pb-16 pt-44">
      <ParallaxLayer
        speed={28}
        className="pointer-events-none absolute -inset-y-8 inset-x-0"
      >
        <Image
          src="/hjm hero bg.jpeg"
          alt="Congregation gathered in a chapel"
          fill
          priority
          unoptimized
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/45 backdrop-blur-[0.5px]" />
        <Image
          src="/hjm hero bg.jpeg"
          alt=""
          fill
          unoptimized
          className="object-cover object-bottom"
          sizes="100vw"
        />
      </ParallaxLayer>

      <HeroStagger className="relative z-10 flex w-full max-w-[944px] flex-col items-center gap-6 text-center">
        <HeroStaggerItem y={12}>
          <Image
            src="/figma-home/hero-cross.svg"
            alt=""
            width={36}
            height={36}
            priority
          />
        </HeroStaggerItem>
        {/* <h1 className="font-gambetta text-[42px] font-medium leading-[1.05] tracking-[-1.8px] text-white md:text-[64px] lg:text-[80px] lg:leading-[72px]"> */}
        <HeroStaggerItem y={20}>
          <h1 className="font-gambetta text-[42px] font-medium leading-[1.05] tracking-[-1.8px] text-[#003b71] md:text-[64px] lg:text-[80px] lg:leading-[72px]">
            A Place of Prayer, Healing,
            <br className="hidden md:block" /> and Encounter with Christ
          </h1>
        </HeroStaggerItem>
        <div className="py-4"></div>
        {/* <p className="max-w-[884px] font-switzer text-[16px] font-light leading-7 text-[#003b71] md:text-[24px]">
          Our Message to you is that God Loves you and wants the best for you in
          life. We the members of Hearts of Jesus and Mary Ministries are
          consistently praying for you.
        </p> */}
        <HeroStaggerItem y={16} className="w-full sm:w-auto">
          <div className="flex w-full flex-col items-center justify-center gap-5 pt-4 sm:w-auto sm:flex-row">
            <Button asChild size="lg" className="w-full px-10 sm:w-auto">
              <Link href={routes.livePrayer}>
                Join Live Prayer
                <ChevronRight aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="w-full px-10 sm:w-auto"
            >
              <Link href={`${routes.livePrayer}#prayer-request`}>
                Submit a Prayer Request
                <ChevronRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </HeroStaggerItem>
      </HeroStagger>
    </section>
  );
}
