// Figma-matched schedule section; renders live schedule entries for the selected date.
import DateSelect from '@/components/dateSelect';
import LiveEvents from '@/components/liveEvents';
import {
  EditorialReveal,
  HoverLift,
  StaggerGrid,
  StaggerItem,
} from '@/components/motionPrimitives';
import { formatScheduleTime } from '@/lib/date';

export default function HomeSchedule({ events, selectedDate }) {
  return (
    <section id="schedule" className="scroll-mt-36 bg-[#F5F1ED] px-6 py-16 md:px-12 md:py-24">
      <div className="mx-auto flex max-w-[966px] flex-col gap-12">
        <EditorialReveal className="flex flex-col justify-between gap-6 text-center lg:flex-row lg:items-end lg:text-left">
          <div className="flex flex-col items-center gap-4 lg:items-start">
            <p className="flex items-center gap-3 font-switzer text-[12px] font-semibold uppercase tracking-[2.4px] text-[#8B3A3A]">
              <span className="size-2 rounded-full bg-[#8B3A3A]" />
              Liturgical Schedule
            </p>
            <h2 className="font-gambetta text-[32px] font-medium leading-10 tracking-[-0.36px] text-[#2C2C2C] md:text-[36px]">
              Live Events
            </h2>
          </div>
          <div className="flex min-w-0 flex-col items-center gap-4 lg:flex-row lg:gap-8">
            <DateSelect selectedDate={selectedDate} />
            <p className="max-w-[300px] font-switzer text-[14px] font-light text-[#6B7280] md:text-[16px] lg:text-left">
              All times listed in Eastern Standard Time (EST)
            </p>
          </div>
        </EditorialReveal>

        <StaggerGrid stagger={0.07} className="flex flex-col gap-6">
          {events.length === 0 ? (
            <StaggerItem>
              <p className="rounded-[10px] border border-[#8B3A3A40] bg-white p-8 text-center font-switzer text-[#6B7280]">
                No scheduled prayer events are available for this date.
              </p>
            </StaggerItem>
          ) : (
            events.map((event) => (
              <StaggerItem key={event.id}>
                <HoverLift y={-2}>
                  <LiveEvents
                    when={event.isLive ? 'live' : 'upcoming'}
                    time={formatScheduleTime(event.startDate, event.timezone)}
                    startDate={event.startDate}
                    endDate={event.endDate}
                    title={event.title}
                    description={event.description || ''}
                    youtubeUrl={event.youtubeUrl}
                  />
                </HoverLift>
              </StaggerItem>
            ))
          )}
        </StaggerGrid>
      </div>
    </section>
  );
}
