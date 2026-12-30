import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, HandHelping } from 'lucide-react';

import PetitionForm from '@/components/petitoionForm';
import {
  EditorialDivider,
  EditorialMaskReveal,
  EditorialReveal,
  HeroStagger,
  HeroStaggerItem,
} from '@/components/motionPrimitives';
import { routes } from '@/routes';

// Public ministry detail composition; ministry is a visible, non-deleted record.
export default function MinistryDetail({ ministry }) {
  return (
    <div>
      <section
        className="pt-36 pb-16 px-9.25 md:pt-50 h-[80vh] bg-cover bg-center flex flex-col gap-8 items-center bg-blend-overlay bg-black/80"
        style={{
          backgroundImage: `url(${ministry.imageUrl || '/intercessoryBg.png'})`,
        }}
      >
        <HeroStagger className="flex flex-col lg:max-w-[50%] gap-5">
          <HeroStaggerItem y={20}>
            <h1 className="text-[36px] md:text-[72px] text-white font-gambetta font-medium text-center tracking-[-2.4px]">
              {ministry.name}
            </h1>
          </HeroStaggerItem>
        </HeroStagger>
      </section>

      <div className="bg-[#F5F1ED] mb-13 px-6 md:px-9 py-8 md:py-14">
        <nav className="flex gap-4 pb-8 md:pb-14 font-medium text-[10px] lg:text-[14px] uppercase font-switzer">
          <ArrowLeft
            aria-hidden="true"
            className="h-3.5 w-3.5 text-[#ADB5BD]"
          />
          <Link href={routes.ministries} className="text-[#ADB5BD]">
            Ministries
          </Link>
          <p className="text-[#ADB5BD]">/</p>
          <p className="text-[#8B3A3A]">{ministry.name}</p>
        </nav>

        <EditorialReveal className="bg-[#8B3A3A] rounded-[10px] text-center py-8 px-6 md:px-[48px] md:py-[60px] flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col items-center gap-6">
            <EditorialMaskReveal className="relative h-[142px] w-[142px] overflow-hidden rounded-full bg-[#F5F1ED] border-2 border-white">
              {ministry.coordinatorImageUrl && (
                <Image
                  src={ministry.coordinatorImageUrl}
                  alt={
                    ministry.coordinatorName || `${ministry.name} coordinator`
                  }
                  fill
                  className="object-cover"
                  sizes="142px"
                />
              )}
            </EditorialMaskReveal>
            <div className="flex flex-col gap-2 font-switzer uppercase">
              <p className="text-[16px] text-white font-semibold tracking-[1.4px] md:text-[20px]">
                {ministry.coordinatorName || 'Ministry coordinator'}
              </p>
              <p className="text-[11px] md:text-[14px] tracking-[1.4px] text-[#D9D9D9]">
                {ministry.name} Leader
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 font-gambetta text-[16px] md:text-[24px] tracking-[-0.48px] text-white">
            <p>{ministry.description}</p>
            {ministry.meetingSchedule && <p>{ministry.meetingSchedule}</p>}
            {ministry.meetingLinks?.length > 0 && (
              <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                {ministry.meetingLinks.map((link, index) => (
                  <a
                    key={`${link}-${index}`}
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-5 py-2 font-switzer text-xs font-semibold uppercase tracking-[1.2px] text-white transition-colors hover:bg-white hover:text-[#8B3A3A] sm:text-sm"
                  >
                    {ministry.meetingLinks.length === 1
                      ? 'Join Meeting'
                      : `Join Meeting ${index + 1}`}
                    <ExternalLink aria-hidden="true" className="size-4" />
                  </a>
                ))}
              </div>
            )}
            {ministry.contactEmail && <p>{ministry.contactEmail}</p>}
            {/* {ministry.contactPhone && <p>{ministry.contactPhone}</p>} */}
          </div>
        </EditorialReveal>

        <section className="bg-white py-8 px-6 md:px-46.25 mt-[53px] rounded-[10px] md:py-24 flex flex-col gap-7">
          <EditorialReveal className="text-center flex flex-col gap-4.5 w-[90%] mx-auto">
            <div className="flex items-center justify-center gap-3">
              <HandHelping
                aria-hidden="true"
                className="text-[#8B3A3A] h-6 w-6"
              />
              <p className="text-[12px] font-bold text-[#8B3A3A] uppercase tracking-[3.65px] font-switzer">
                Sacred Petitions
              </p>
            </div>
            <h2 className="text-[#2C2C2C] font-gambetta text-2xl md:text-[32px]">
              Submit a Prayer Request
            </h2>
            <p className="text-[12px] md:text-[18px] font-switzer text-[#4A5565] leading-4.75">
              Your intentions will be placed at the foot of the altar and
              remembered in our daily intercessory sessions.
            </p>
            <EditorialDivider className="h-px bg-[#D4AF37] w-24 my-3 mx-auto" />
          </EditorialReveal>
          <EditorialReveal delay={0.1} className="py-6.5 px-5 bg-[#F5F1ED59] rounded-[16px]">
            <PetitionForm />
          </EditorialReveal>
        </section>
      </div>
    </div>
  );
}
