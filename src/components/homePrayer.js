// Figma-matched prayer request section; composes the working submission form.
import Image from 'next/image';
import { MessageSquare } from 'lucide-react';

import PetitionForm from '@/components/petitoionForm';
import {
  EditorialDivider,
  EditorialReveal,
  ParallaxLayer,
} from '@/components/motionPrimitives';

export default function HomePrayer() {
  return (
    <section id="petition" className="relative overflow-hidden bg-white px-6 py-16 md:px-12 md:py-24">
      <ParallaxLayer
        speed={20}
        className="pointer-events-none absolute -left-28 -top-16"
      >
        <Image
          src="/figma-home/petition-ornament.svg"
          alt=""
          width={378}
          height={378}
          className="-rotate-[27deg] opacity-100"
        />
      </ParallaxLayer>
      <div className="relative mx-auto flex max-w-[896px] flex-col gap-16 px-0 md:px-12">
        <EditorialReveal className="flex flex-col items-center gap-4 text-center">
          <p className="flex items-center gap-2 font-switzer text-[12px] font-bold uppercase tracking-[3.6px] text-[#8B3A3A]">
            <MessageSquare aria-hidden="true" className="size-6" />
            Sacred Petitions
          </p>
          <h2 className="font-gambetta text-[32px] font-medium tracking-[-0.36px] text-[#2C2C2C] md:text-[36px]">
            Submit a Prayer Request
          </h2>
          <p className="max-w-[700px] font-switzer text-[16px] leading-7 text-[#4B5563] md:text-[18px]">
            Your intentions will be placed at the foot of the altar and
            remembered in our daily intercessory sessions.
          </p>
          <EditorialDivider className="h-px w-24 bg-[#D4AF37]" />
        </EditorialReveal>
        <EditorialReveal
          delay={0.1}
          y={16}
          className="rounded-[15px] border border-black/5 bg-[#F5F1ED6B] p-6 shadow-sm md:p-12"
        >
          <PetitionForm />
        </EditorialReveal>
      </div>
    </section>
  );
}
