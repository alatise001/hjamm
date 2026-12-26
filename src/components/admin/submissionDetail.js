import Link from 'next/link';
import { ArrowLeft, Lock } from 'lucide-react';

import { routes } from '@/routes';
import { formatEventDate } from '@/lib/date';
import SectionCard from '@/components/admin/sectionCard';
import StatusBadge from '@/components/admin/statusBadge';
import SubmissionActions from '@/components/admin/submissionActions';

function DetailLine({ label, value }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="font-switzer text-[11px] font-semibold leading-[16px] text-admin-muted">
        {label}
      </dt>
      <dd className="font-switzer text-[12px] leading-[17px] text-admin-ink">
        {value === null || value === undefined || value === '' ? '—' : value}
      </dd>
    </div>
  );
}

function SubmissionDetails({ submission }) {
  if (submission.type === 'prayer') {
    return (
      <>
        <SectionCard className="p-[15px_17px]">
          <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
            Prayer request
          </h2>
          <blockquote className="mt-3 font-switzer text-[14px] leading-[20px] text-admin-ink">
            {submission.message
              ? `“${submission.message}”`
              : 'No request message provided.'}
          </blockquote>
        </SectionCard>
        <SectionCard className="p-[15px_17px]">
          <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
            Submission details
          </h2>
          <dl className="mt-3 grid gap-4 sm:grid-cols-3">
            <DetailLine label="Submitted by" value={submission.name} />
            <DetailLine label="Type" value={submission.label} />
            <DetailLine label="Reference" value={submission.reference} />
          </dl>
        </SectionCard>
      </>
    );
  }

  if (submission.type === 'volunteer') {
    return (
      <SectionCard className="p-[15px_17px]">
        <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
          Volunteer application details
        </h2>
        <dl className="mt-3 grid gap-4">
          <DetailLine label="Applicant" value={submission.name} />
          <DetailLine label="Email" value={submission.email} />
          <DetailLine label="Area of interest" value={submission.ministryName} />
          <DetailLine label="Availability" value={submission.phone} />
          <DetailLine label="Message" value={submission.message} />
        </dl>
      </SectionCard>
    );
  }

  return (
    <SectionCard className="p-[15px_17px]">
      <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
        Event registration details
      </h2>
      <dl className="mt-3 grid gap-4">
        <DetailLine label="Registrant" value={submission.name} />
        <DetailLine label="Email" value={submission.email} />
        <DetailLine label="Event" value={submission.eventTitle} />
        <DetailLine
          label="Session"
          value={
            submission.eventDate
              ? `${formatEventDate(submission.eventDate)} WAT`
              : 'Date to be confirmed'
          }
        />
        <DetailLine label="Guests" value={submission.guests} />
        <DetailLine label="Registration note" value={submission.message} />
      </dl>
    </SectionCard>
  );
}

// Complete Figma detail layout shared by prayer, volunteer, and event submissions.
export default function SubmissionDetail({ submission }) {
  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminSubmissions}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Submissions inbox
        </Link>

        <section className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              {submission.title}
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Received {formatEventDate(submission.createdAt)} WAT
            </p>
          </div>
          <StatusBadge status={submission.statusLabel} urgent={submission.urgent} />
        </section>

        <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-[13px]">
            <SubmissionDetails submission={submission} />
            <div className="flex items-start gap-2 rounded-[7px] border border-admin-border bg-admin-panel px-[13px] py-[11px]">
              <Lock
                aria-hidden="true"
                className="mt-0.5 size-4 text-admin-red-dark"
              />
              <div>
                <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red-dark">
                  Private submission
                </p>
                <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Visible only to authorised ministry staff.
                </p>
              </div>
            </div>
          </div>

          <aside className="w-full shrink-0 lg:w-[292px]">
            <SectionCard className="p-0">
              <h2 className="px-[17px] pt-[15px] font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Review submission
              </h2>
              <SubmissionActions
                id={submission.id}
                type={submission.type}
                currentStatus={submission.status}
                urgent={submission.urgent}
              />
            </SectionCard>
          </aside>
        </section>
      </div>
    </main>
  );
}
