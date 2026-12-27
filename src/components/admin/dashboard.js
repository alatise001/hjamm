import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { routes } from '@/routes';

function MetricCard({ title, value, detail, icon }) {
  return (
    <article className="flex min-h-[118px] flex-1 flex-col gap-[5px] rounded-[9px] border border-[#E8E3DD] bg-white px-[15px] py-[13px]">
      <div className="flex items-center gap-[6px]">
        <h2 className="min-w-0 flex-1 font-switzer text-[12px] font-semibold text-[#4B5563]">
          {title}
        </h2>
        <span className="rounded-[6px] bg-[#F6EAE7] p-[5px]">
          <Image src={icon} alt="" width={15} height={15} className="size-[15px]" />
        </span>
      </div>
      <p className="font-gambetta text-[28px] font-medium leading-[38px] text-[#2C2C2C]">
        {String(value).padStart(2, '0')}
      </p>
      <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
        {detail}
      </p>
    </article>
  );
}

function PanelEmpty({ label }) {
  return (
    <div className="flex min-h-[189px] flex-col items-center justify-center gap-1 px-6 text-center">
      <p className="font-switzer text-[13px] font-semibold text-[#2C2C2C]">
        No {label} yet
      </p>
      <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
        New items will appear here automatically.
      </p>
    </div>
  );
}

function EventsPanel({ events }) {
  return (
    <section className="min-w-0 flex-1 overflow-hidden rounded-[9px] border border-[#E8E3DD] bg-white">
      <div className="flex items-center gap-2 px-4 py-[14px]">
        <div className="min-w-0 flex-1">
          <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
            Upcoming events
          </h2>
          <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
            Next on the public calendar
          </p>
        </div>
        <Link
          href={routes.adminEvents}
          className="font-switzer text-[12px] font-semibold text-[#8B3A3A]"
        >
          View events
        </Link>
      </div>
      <div className="h-px bg-[#E8E3DD]" />
      {events.length === 0 ? (
        <PanelEmpty label="upcoming events" />
      ) : (
        events.map((event, index) => (
          <div key={event.id}>
            <div className="flex items-center gap-2.5 px-4 py-[13px]">
              <span className="rounded-[7px] bg-[#F5F1ED] p-2">
                <Image
                  src="/admin-assets/events-list.svg"
                  alt=""
                  width={17}
                  height={17}
                  className="size-[17px]"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C]">
                  {event.title}
                </p>
                <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                  {event.date}
                </p>
              </div>
              <span className="rounded-full bg-[#E5F1E9] px-2 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] text-[#225943]">
                Published
              </span>
            </div>
            {index < events.length - 1 && <div className="h-px bg-[#E8E3DD]" />}
          </div>
        ))
      )}
    </section>
  );
}

function SubmissionsPanel({ submissions }) {
  return (
    <section className="min-w-0 flex-1 overflow-hidden rounded-[9px] border border-[#E8E3DD] bg-white">
      <div className="flex items-center gap-2 px-4 py-[14px]">
        <div className="min-w-0 flex-1">
          <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
            Submissions to review
          </h2>
          <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
            Private · visible to authorised staff
          </p>
        </div>
        <Link
          href={routes.adminSubmissions}
          className="font-switzer text-[12px] font-semibold text-[#8B3A3A]"
        >
          Open inbox
        </Link>
      </div>
      <div className="h-px bg-[#E8E3DD]" />
      {submissions.length === 0 ? (
        <PanelEmpty label="submissions" />
      ) : (
        submissions.map((submission, index) => (
          <div key={`${submission.type}-${submission.id}`}>
            <div className="flex items-center gap-2.5 px-4 py-[13px]">
              <span className="rounded-[7px] bg-[#F5F1ED] p-2">
                <Image
                  src="/admin-assets/submissions-list.svg"
                  alt=""
                  width={17}
                  height={17}
                  className="size-[17px]"
                />
              </span>
              <div className="min-w-0 flex-1">
                <Link
                  href={`${routes.adminSubmissionDetails(submission.id)}?type=${submission.type}`}
                  className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C] hover:text-admin-red"
                >
                  {submission.title}
                </Link>
                <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                  {submission.date}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${
                  submission.urgent
                    ? 'bg-[#F9E6E3] text-[#8B3A3A]'
                    : 'bg-[#F5F1ED] text-[#4B5563]'
                }`}
              >
                {submission.tag}
              </span>
            </div>
            {index < submissions.length - 1 && (
              <div className="h-px bg-[#E8E3DD]" />
            )}
          </div>
        ))
      )}
    </section>
  );
}

function ActivityPanel({ activity }) {
  return (
    <section className="min-w-0 flex-1 overflow-hidden rounded-[9px] border border-admin-border bg-white">
      <div className="px-4 py-[14px]">
        <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
          Recent activity
        </h2>
        <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
          Latest changes from dashboard staff
        </p>
      </div>
      <div className="h-px bg-admin-border" />
      {activity.length === 0 ? (
        <PanelEmpty label="activity" />
      ) : (
        activity.map((item, index) => (
          <div key={item.id}>
            <div className="px-4 py-[13px]">
              <p className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
                {item.summary}
              </p>
              <p className="mt-1 font-switzer text-[12px] text-admin-muted">
                {item.date}
              </p>
            </div>
            {index < activity.length - 1 && (
              <div className="h-px bg-admin-border" />
            )}
          </div>
        ))
      )}
    </section>
  );
}

export default function AdminDashboard({ data }) {
  const { metrics, upcomingEvents, submissions, activity, todayLabel, role } =
    data;
  const isAdmin = role === 'ADMIN';

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <h1 className="font-gambetta text-[40px] font-medium leading-[54px] text-[#2C2C2C]">
              Overview
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-[#4B5563]">
              Manage your website content and look after incoming submissions.
            </p>
          </div>
          <Button
            asChild
            className="h-9 w-fit rounded-[7px] px-[13px] py-[9px] text-[13px] font-semibold normal-case"
          >
            <Link href={routes.adminNewEvent}>
              <Image
                src="/admin-assets/plus.svg"
                alt=""
                width={16}
                height={16}
                className="size-4"
              />
              New event
            </Link>
          </Button>
        </div>

        <section className="mt-5 flex overflow-hidden rounded-[10px] bg-[#722F2F] text-white">
          <div className="flex min-w-0 flex-1 flex-col gap-[6px] px-6 py-[22px]">
            <p className="font-switzer text-[11px] font-semibold tracking-[1.25px] text-[#F4D983]">
              {todayLabel.toUpperCase()}
            </p>
            <h2 className="font-gambetta text-[27px] font-medium leading-[37px]">
              Welcome back, HJAMM team.
            </h2>
            <p className="font-switzer text-[13px] leading-[18px]">
              Review what needs your attention before it goes live.
            </p>
          </div>
          <div className="relative hidden h-[124px] w-[252px] shrink-0 md:block">
            <Image
              src="/admin-assets/ministry-gathering.png"
              alt=""
              fill
              priority
              className="object-cover"
              sizes="252px"
            />
          </div>
        </section>

        <section className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Upcoming events"
            value={metrics.upcomingEvents}
            detail="Published to the website"
            icon="/admin-assets/events-small.svg"
          />
          <MetricCard
            title={isAdmin ? 'New submissions' : 'Pending testimonials'}
            value={isAdmin ? metrics.newSubmissions : metrics.pendingTestimonials}
            detail={
              isAdmin
                ? `${metrics.urgentSubmissions} flagged urgent`
                : 'Awaiting review'
            }
            icon="/admin-assets/submissions-small.svg"
          />
          <MetricCard
            title="Draft content"
            value={metrics.draftContent}
            detail="Not yet public"
            icon="/admin-assets/books-small.svg"
          />
          <MetricCard
            title="Photos to review"
            value={metrics.pendingPhotos}
            detail="Awaiting moderation"
            icon="/admin-assets/gallery-small.svg"
          />
        </section>

        <section className="mt-5 flex flex-col gap-[14px] xl:flex-row">
          <EventsPanel events={upcomingEvents} />
          {isAdmin ? (
            <SubmissionsPanel submissions={submissions} />
          ) : (
            <ActivityPanel activity={activity} />
          )}
        </section>

        {isAdmin && activity.length > 0 && (
          <section className="mt-[14px]">
            <ActivityPanel activity={activity} />
          </section>
        )}

        <p className="mt-4 flex items-center gap-2 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
          <Image
            src="/admin-assets/external-small.svg"
            alt=""
            width={14}
            height={14}
            className="size-[14px]"
          />
          Published content appears on hjamm.vercel.app. Drafts and submissions stay private.
        </p>
      </div>
    </main>
  );
}
