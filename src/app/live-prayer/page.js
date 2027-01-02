import Link from 'next/link';
import { Clock3, HandHelping, KeyRound, Leaf, Phone, UsersRound } from 'lucide-react';

import PetitionForm from '@/components/petitoionForm';
import MeetingPlatformIcon from '@/components/meetingPlatformIcon';
import {
  EditorialReveal,
  HeroStagger,
  HeroStaggerItem,
  HoverLift,
  StaggerGrid,
  StaggerItem,
} from '@/components/motionPrimitives';
import { Button } from '@/components/ui/button';
import { getPublicPrayerLines } from '@/lib/data/public/livePrayer';
import { meetingPlatformMeta } from '@/lib/prayerLineConstants';
import { routes } from '@/routes';

export const dynamic = 'force-dynamic';

function frequencyLabel(line) {
  if (line.scheduleNote) return line.scheduleNote;
  return line.frequency === 'DAILY'
    ? 'Daily'
    : line.frequency === 'WEEKLY'
      ? 'Weekly'
      : 'Monthly';
}

export default async function LivePrayer() {
  const prayerLines = await getPublicPrayerLines();

  return (
    <div>
      <section className="pt-36 pb-16 px-9.25 md:pt-50 h-fit md:h-[80vh] bg-[url('/livePrayerBg.jpg')] bg-cover bg-center flex flex-col gap-8 items-center bg-blend-overlay bg-black/80">
        <HeroStagger className="flex flex-col gap-5 items-center">
          <HeroStaggerItem y={20}>
            <h1 className="text-[36px] md:text-[72px] text-white font-gambetta font-medium text-center tracking-[-2.4px]">
              Our Live Prayer Lines
            </h1>
          </HeroStaggerItem>
          <HeroStaggerItem y={16}>
            <p className="text-[#C9C6C6] italic text-[14px] md:text-[24px] font-light font-switzer text-center">
              &quot;For where two or three are gathered together in my name, there
              am I in the midst of them.&quot;
            </p>
          </HeroStaggerItem>
        </HeroStagger>
      </section>

      <StaggerGrid className="bg-white py-8 md:py-[70px] px-6 md:px-[48px] flex flex-col md:flex-row md:justify-between gap-10 items-center">
        <StaggerItem>
          <Stat icon={UsersRound} value="1000+" label="DAILY INTERCESSORS" />
        </StaggerItem>
        <StaggerItem>
          <Stat icon={Clock3} value="24/7" label="PRAYER COVERAGE" />
        </StaggerItem>
        <StaggerItem>
          <Stat icon={Leaf} value="Infinite" label="SPIRITUAL GROWTH" />
        </StaggerItem>
      </StaggerGrid>

      <section className="bg-[#F5F1ED] py-8 md:py-[59px] px-6 md:px-[43px] flex flex-col gap-8 md:gap-10">
        <EditorialReveal className="text-center flex flex-col md:items-start gap-2 w-[90%] mx-auto">
          <h2 className="text-[#2C2C2C] font-gambetta text-2xl md:text-[32px]">
            Prayer Directory
          </h2>
          <p className="text-[12px] md:text-[18px] font-switzer text-[#4A5565] leading-4.75">
            Find the prayer line that speaks to your heart and join our
            scheduled sessions.
          </p>
        </EditorialReveal>

        <div className="flex flex-col lg:flex-row gap-10">
          <StaggerGrid className="flex lg:w-[70%] flex-col gap-6">
            {prayerLines.length === 0 ? (
              <StaggerItem>
                <div className="rounded-[10px] bg-white p-8 text-center font-switzer text-[#6B7280]">
                  Prayer lines will appear here soon.
                </div>
              </StaggerItem>
            ) : (
              prayerLines.map((line) => (
                <StaggerItem key={line.id}>
                  <HoverLift y={-2}>
                    <article
                      className="bg-white p-6 md:p-8 flex flex-col items-center md:items-start md:flex-row gap-6 md:gap-8 rounded-[10px]"
                    >
                      <div className="bg-[#F5F1ED] flex justify-center items-center h-12 w-12 aspect-square rounded-full md:h-14 md:w-14">
                        <MeetingPlatformIcon
                          platform={
                            line.meetingUrl
                              ? line.meetingPlatform || 'OTHER'
                              : 'PHONE'
                          }
                          className="text-[#D4AF37] h-5 w-5 md:h-6 md:w-6"
                        />
                      </div>
                      <div className="flex flex-col items-center gap-2 md:gap-1 md:items-start">
                        <div className="flex py-0.5 px-2 w-fit bg-[#D4AF37] rounded-[2px]">
                          <p className="uppercase text-[8px] md:text-[10px] font-switzer font-bold tracking-[1px] text-white">
                            {frequencyLabel(line)}
                          </p>
                        </div>
                        <p className="text-[#2C2C2C] text-[18px] md:text-[24px] font-semibold tracking-[-0.24px] font-gambetta">
                          {line.name}
                        </p>
                        <div className="flex gap-2 md:gap-3 items-center">
                          <Clock3 aria-hidden="true" className="text-[#8B3A3A] h-3 w-3 md:h-4 md:w-4" />
                          <p className="text-[#6B7280] text-[10px] md:text-[14px] tracking-[1.4px] font-switzer">
                            {line.scheduleNote || line.frequency}
                          </p>
                        </div>
                      </div>
                      <div className="md:ml-auto flex flex-col gap-2 md:gap-3 items-center justify-center shrink-0">
                        {line.meetingUrl && (
                          <Button asChild className="rounded-[0] md:h-12 w-[220px] px-4">
                            <a
                              href={line.meetingUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <MeetingPlatformIcon
                                platform={line.meetingPlatform || 'OTHER'}
                                className="size-4 shrink-0"
                              />
                              {meetingPlatformMeta(line.meetingPlatform).ctaLabel}
                            </a>
                          </Button>
                        )}
                        {line.dialNumber && (
                          <Button
                            asChild
                            variant={line.meetingUrl ? 'outline' : 'default'}
                            className="rounded-[0] md:h-12 w-[220px] px-4"
                          >
                            <a href={`tel:${line.dialNumber.replace(/[^\d+]/g, '')}`}>
                              <Phone aria-hidden="true" className="size-4 shrink-0" />
                              <span className="truncate">
                                CALL {line.dialNumber}
                              </span>
                            </a>
                          </Button>
                        )}
                        {line.accessCode && (
                          <div className="flex h-12 w-[220px] items-center justify-center gap-2 border border-[#D4AF374D] bg-white font-switzer text-[12px] font-semibold text-[#4B5563]">
                            <KeyRound aria-hidden="true" className="size-4" />
                            CODE: {line.accessCode}#
                          </div>
                        )}
                      </div>
                    </article>
                  </HoverLift>
                </StaggerItem>
              ))
            )}
          </StaggerGrid>

          <EditorialReveal delay={0.1} className="flex flex-col gap-6 md:gap-10">
            <div className="bg-white py-6 lg:py-10 flex flex-col gap-6 md:gap-10 rounded-[10px] px-6">
              <div>
                <h2 className="text-[#2C2C2C] font-gambetta text-2xl md:text-[32px]">
                  Submit a Prayer Request
                </h2>
                <p className="mt-2 text-[12px] md:text-[18px] font-switzer text-[#4A5565] leading-4.75">
                  Your intentions will be placed at the foot of the altar and
                  remembered in our daily intercessory sessions.
                </p>
              </div>
              <PetitionForm />
            </div>
            <div className="bg-[#8B3A3A] text-left w-full rounded-[10px] py-4 lg:py-16 lg:px-8 px-6 flex flex-col gap-2">
              <h2 className="text-white text-[18px] font-semibold md:text-[20px] italic font-gambetta leading-10">
                Need Guidance?
              </h2>
              <p className="text-[#FFFFFFCC] font-switzer font-light text-[12px] md:text-[14px]">
                Our spiritual directors are available for private consultation.
              </p>
              <Button asChild variant="outline" className="mt-3 md:w-fit tracking-[1.4px] w-full">
                <Link href={routes.aboutUs}>CONTACT US</Link>
              </Button>
            </div>
          </EditorialReveal>
        </div>
      </section>
    </div>
  );
}

function Stat({ icon: Icon, value, label }) {
  return (
    <div className="flex flex-col md:flex-row justify-center items-center gap-4">
      <div className="bg-[#F5F1ED] flex justify-center items-center h-10 w-10 aspect-square rounded-full md:h-16 md:w-16">
        <Icon aria-hidden="true" className="text-[#8B3A3A] h-4 w-4 md:h-8 md:w-8" />
      </div>
      <div>
        <p className="text-[#2C2C2C] text-[18px] text-center md:text-left md:text-[24px] font-bold tracking-[-0.24px] font-gambetta">
          {value}
        </p>
        <p className="text-[#6B7280] text-[10px] md:text-[14px] tracking-[1.4px] font-switzer">
          {label}
        </p>
      </div>
    </div>
  );
}
