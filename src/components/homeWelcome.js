// Figma-matched welcome section; accepts the featured event used by the callout.
import Image from 'next/image';
import Link from 'next/link';

import {
  EditorialMaskReveal,
  EditorialReveal,
} from '@/components/motionPrimitives';
import { routes } from '@/routes';

export default function HomeWelcome({ event }) {
  return (
    <section className="bg-white px-6 py-12 md:px-10 md:py-[49px]">
      <div className="mx-auto grid max-w-[1280px] items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <EditorialMaskReveal className="relative mx-auto aspect-[1.03] max-h-[651px] w-full max-w-[535px] overflow-hidden rounded-[13px] bg-[#8B3A3A] lg:max-w-none">
          <Image
            src="/figma-home/welcome-overlay.png"
            alt=""
            fill
            unoptimized
            className="object-cover opacity-10"
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
          <Image
            src="/figma-home/welcome-art.png"
            alt="People praying across Africa"
            fill
            unoptimized
            className="object-contain p-8"
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
        </EditorialMaskReveal>

        <EditorialReveal
          delay={0.08}
          className="mx-auto flex w-full max-w-[535px] flex-col gap-4 md:text-center lg:mx-0 lg:text-left"
        >
          {event && (
            <Link
              href={routes.eventsDetails(event.slug)}
              className="mx-auto flex w-fit max-w-full items-center gap-3 rounded-full border border-[#8B3A3A1A] bg-[#D4AF3736] p-1 pr-5 shadow-sm lg:mx-0"
            >
              <span className="rounded-full bg-[#8B3A3A] px-4 py-2 font-switzer text-[10px] font-bold uppercase tracking-[1px] text-white">
                Upcoming retreat
              </span>
              <span className="truncate font-gambetta text-[12px] italic text-[#411D1D]">
                Theme: {event.title}
              </span>
              <span className="shrink-0 font-switzer text-[10px] font-semibold underline">
                See more
              </span>
            </Link>
          )}
          <p className="font-gambetta text-[14px] font-bold uppercase tracking-[3.5px] text-[#D4AF37]">
            The city of Jesus &amp; Mary
          </p>
          <h2 className="font-gambetta text-[30px] font-medium leading-[1.15] tracking-[-0.36px] text-[#2C2C2C] md:text-[36px]">
            Welcome to the Hearts of Jesus &amp; Mary Ministries
          </h2>
          <p className="font-switzer text-[16px] leading-[29px] text-[#4B5563] md:text-[18px]">
            We are living in perilous times where so many children of God are
            held captive by the forces of darkness. There was a need to raise
            men and women of prayer, who can stand against them and shake the
            shackles off. This is our vision: to raise fire brand Christians.
          </p>
          <p className="font-switzer text-[16px] leading-[29px] text-[#4B5563] md:text-[18px]">
            Under his guidance, HJM ensures every prayer session and teaching
            remains faithful to the Magisterium and the Sacred Tradition of the
            Catholic Church. Our Message to you is that God Loves you and wants
            the best for you in life. We the members of Hearts of Jesus and Mary
            Ministries are consistently praying for you.
          </p>
        </EditorialReveal>
      </div>
    </section>
  );
}
