import { Cross } from 'lucide-react';

import MinistriesBlock from '@/components/ministriesBlock';
import {
  EditorialReveal,
  HeroStagger,
  HeroStaggerItem,
  HoverLift,
  StaggerGrid,
  StaggerItem,
} from '@/components/motionPrimitives';

// Public ministries listing composition; receives only visible ministry records.
export default function MinistriesPageContent({ ministries }) {
  return (
    <div>
      <section className="pt-36 pb-16 px-9.25 md:pt-50 h-[80vh] bg-[url('/ministriesBg.jpg')] bg-cover bg-center flex flex-col gap-8 items-center bg-blend-overlay bg-black/80">
        <HeroStagger className="flex flex-col gap-8 items-center w-full">
          <HeroStaggerItem y={12} className="hidden md:block">
            <Cross
              aria-hidden="true"
              className="h-[31px] w-[25px] text-white"
            />
          </HeroStaggerItem>
          <HeroStaggerItem y={20} className="flex flex-col lg:max-w-[50%] gap-5">
            <h1 className="text-[36px] md:text-[72px] text-white font-gambetta font-medium text-center tracking-[-2.4px]">
              A Communion of Heart
            </h1>
            <p className="text-white italic text-[14px] md:text-[24px] font-light font-switzer text-center">
              Discover the various ways we serve together as one body in Christ,
              bringing the healing presence of the Sacred Hearts to the world.
            </p>
          </HeroStaggerItem>
        </HeroStagger>
      </section>

      <section className="bg-[#F5F1ED] py-8 md:py-[70px] md:px-[36px] px-6 flex flex-col gap-7">
        <EditorialReveal className="text-center flex flex-col gap-4.5 w-[90%] mx-auto">
          <h2 className="text-[#2C2C2C] font-gambetta text-2xl md:text-[32px]">
            Our Ministries
          </h2>
        </EditorialReveal>

        {ministries.length === 0 ? (
          <p className="text-center font-switzer text-[14px] text-[#6B7280]">
            Ministry profiles will appear here soon.
          </p>
        ) : (
          <StaggerGrid className="flex flex-col md:grid md:grid-cols-3 lg:grid lg:grid-cols-4 gap-6 md:gap-14">
            {ministries.map((ministry) => (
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
        )}
      </section>
    </div>
  );
}
