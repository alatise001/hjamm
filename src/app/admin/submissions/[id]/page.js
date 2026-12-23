import { notFound } from 'next/navigation';
import Link from 'next/link';

import { routes } from '@/routes';
import { getSubmission } from '@/lib/adminSubmissions';
import { formatDate } from '@/lib/date';
import SectionCard from '@/components/admin/sectionCard';
import DetailField from '@/components/admin/detailField';
import Callout from '@/components/admin/callout';
import SubmissionActions from '@/components/admin/submissionActions';
import AdminAccessDenied from '@/components/admin/AdminAccessDenied';
import { requireRole } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const submission = await getSubmission(id);

  return {
    title: submission
      ? `${submission.title} | HJAMM Admin`
      : 'Submission not found',
  };
}

export default async function SubmissionDetailPage({ params }) {
  const result = await requireRole('ADMIN')();
  if (result?.denied) return <AdminAccessDenied />;
  const { id } = await params;
  const submission = await getSubmission(id);

  if (!submission) {
    notFound();
  }

  const isVolunteer = submission.type === 'volunteer';
  const isEventRegistration = submission.type === 'registration';

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminSubmissions}
          className="inline-flex items-center gap-7 font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <span>←</span>
          Submissions inbox
        </Link>

        <section className="mt-4 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-3">
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              {submission.title}
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Received {formatDate(submission.createdAt)} at{' '}
              {new Date(submission.createdAt).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
                timeZone: 'Africa/Lagos',
              })} WAT
            </p>
          </div>
          {submission.urgent && (
            <span className="rounded-full bg-admin-panel-active px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] text-admin-red-dark">
              Urgent
            </span>
          )}
        </section>

        <section className="mt-4 flex gap-15">
          <div className="min-w-0 flex-1 flex-col gap-13">
            {isVolunteer ? (
              <>
                <SectionCard className="p-[15px_17px] gap-12">
                  <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                    Volunteer application details
                  </h2>
                  <DetailField label="Applicant" value={submission.name || 'Anonymous'} />
                  <DetailField label="Email" value={submission.email || '—'} />
                  {submission.message && (
                    <DetailField label="Message" value={submission.message} />
                  )}
                </SectionCard>

                <div className="flex flex-col gap-4 px-[11px] py-[11px] bg-admin-panel rounded-[7px] border border-admin-border">
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red-dark">
                    Private submission
                  </p>
                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    Visible only to authorised ministry staff.
                  </p>
                </div>
              </>
            ) : isEventRegistration ? (
              <>
                <SectionCard className="p-[15px_17px] gap-12">
                  <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                    Event registration details
                  </h2>
                  <DetailField label="Registrant" value={submission.name || 'Anonymous'} />
                  <DetailField label="Email" value={submission.email || '—'} />
                  <DetailField label="Event" value={submission.eventTitle || 'First Friday Devotion'} />
                  <DetailField
                    label="Session"
                    value={
                      submission.eventDate
                        ? `${formatDate(submission.eventDate)} · ${new Date(
                            submission.eventDate,
                          ).toLocaleTimeString('en-US', {
                            hour: 'numeric',
                            minute: '2-digit',
                            hour12: true,
                            timeZone: 'Africa/Lagos',
                          })} WAT`
                        : '4 Dec 2026 · 6:00 PM WAT'
                    }
                  />
                  {submission.message && (
                    <DetailField label="Registration note" value={submission.message} />
                  )}
                </SectionCard>

                <div className="flex flex-col gap-4 px-[11px] py-[11px] bg-admin-panel rounded-[7px] border border-admin-border">
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red-dark">
                    Private submission
                  </p>
                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    Visible only to authorised ministry staff.
                  </p>
                </div>
              </>
            ) : (
              <>
                <SectionCard>
                  <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink px-4 py-[16px] pb-0">
                    {submission.type === 'prayer'
                      ? 'Prayer request'
                      : 'Event registration'}
                  </h2>
                  <p className="font-switzer text-[17px] leading-[23px] text-admin-ink px-4 py-4">
                    &ldquo;{submission.message || 'No message provided.'}&rdquo;
                  </p>
                </SectionCard>

                <SectionCard>
                  <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink px-4 py-[16px] pb-0">
                    Submission details
                  </h2>
                  <div className="px-4 py-4 grid grid-cols-3 gap-6">
                    <div>
                      <p className="font-switzer text-[12px] font-semibold tracking-[1.2px] text-admin-muted uppercase">
                        Submitted by
                      </p>
                      <p className="mt-1 font-switzer text-[13px] leading-[18px] text-admin-ink">
                        {submission.name || 'Anonymous'}
                      </p>
                    </div>
                    <div>
                      <p className="font-switzer text-[12px] font-semibold tracking-[1.2px] text-admin-muted uppercase">
                        Type
                      </p>
                      <p className="mt-1 font-switzer text-[13px] leading-[18px] text-admin-ink">
                        {submission.label}
                      </p>
                    </div>
                    <div>
                      <p className="font-switzer text-[12px] font-semibold tracking-[1.2px] text-admin-muted uppercase">
                        Reference
                      </p>
                      <p className="mt-1 font-switzer text-[13px] leading-[18px] text-admin-ink">
                        {submission.reference}
                      </p>
                    </div>
                  </div>
                </SectionCard>

                <Callout
                  title="Private submission"
                  description="Submissions are not published. Restrict CSV exports to authorised staff."
                />
              </>
            )}
          </div>

          <aside className="shrink-0 w-[310px]">
            {isVolunteer || isEventRegistration ? (
              <SubmissionActions
                id={submission.id}
                type={submission.type}
                urgent={submission.urgent}
              />
            ) : (
              <SectionCard>
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink px-4 py-[16px] pb-0">
                  Review submission
                </h2>
                <SubmissionActions
                  id={submission.id}
                  type={submission.type}
                  urgent={submission.urgent}
                />
              </SectionCard>
            )}
          </aside>
        </section>
      </div>
    </main>
  );
}
