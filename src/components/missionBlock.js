import Image from 'next/image';

import MissionForm from '@/components/missionForm';
import {
  EditorialDivider,
  EditorialReveal,
  ParallaxLayer,
  QuoteReveal,
} from '@/components/motionPrimitives';

export default function MissionBlock({ ministries = [] }) {
  return (
    <div className="mx-auto flex max-w-[1280px] flex-col overflow-hidden rounded-[15px] bg-white shadow-sm lg:min-h-[650px] lg:flex-row">
      <div className="relative flex min-h-[440px] flex-col justify-center overflow-hidden px-8 py-20 lg:w-[60%] lg:px-20">
        <ParallaxLayer speed={20} className="pointer-events-none absolute -inset-y-6 inset-x-0">
          <Image
            src="/figma-home/volunteers.png"
            alt="Volunteers serving together"
            fill
            unoptimized
            className="object-cover"
            sizes="(min-width: 1024px) 60vw, 100vw"
          />
        </ParallaxLayer>
        <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px]" />
        <div className="relative max-w-[530px]">
          <EditorialDivider origin="left" className="mb-8 h-0.5 w-12 bg-[#D4AF37]" />
          <QuoteReveal>
            <p className="font-gambetta text-[42px] font-medium italic leading-[1.05] tracking-[-1.5px] text-white md:text-[60px]">
              &ldquo;Be the hands and
              <br /> heart of Christ&rdquo;
            </p>
            <p className="mt-8 max-w-[430px] font-switzer text-[16px] font-light leading-7 text-white/80 md:text-[20px]">
              Every act of service is a prayer in motion. Join our mission to
              bring healing and encounter to the globe at large.
            </p>
          </QuoteReveal>
        </div>
      </div>

      <EditorialReveal
        delay={0.1}
        className="flex flex-col justify-center px-6 py-12 lg:w-[40%] lg:px-12"
      >
        <p className="font-switzer text-[12px] font-bold uppercase tracking-[2.4px] text-[#D4AF37]">
          Vocation of Service
        </p>
        <h2 className="mt-3 font-gambetta text-[32px] font-medium leading-10 tracking-[-0.24px] text-[#2C2C2C] md:text-[36px]">
          Join Our Mission
        </h2>
        <p className="mt-3 font-switzer text-[14px] leading-6 text-[#6A7282] md:text-[16px]">
          Is the Holy Spirit calling you to serve? Please share your details
          below to begin your journey with our ministry family.
        </p>
        <div className="mt-8">
          <MissionForm ministries={ministries} />
        </div>
        <p className="mt-6 text-center font-switzer text-[11px] italic uppercase tracking-[0.55px] text-[#99A1AF]">
          Guided by the Sacred Hearts of Jesus &amp; Mary
        </p>
      </EditorialReveal>
    </div>
  );
}
