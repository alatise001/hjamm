import Link from 'next/link';
import { routes } from '@/routes';

import { formatDate } from '@/lib/date';
import { submissionTypeIcons } from '@/lib/adminSubmissions';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Callout from '@/components/admin/callout';
import EmptyState from '@/components/admin/emptyState';
import PageHeader from '@/components/admin/pageHeader';
import SectionCard from '@/components/admin/sectionCard';
import StatusBadge from '@/components/admin/statusBadge';
import SubmissionFilters from '@/components/admin/submissionFilters';
import SubmissionTabs from '@/components/admin/submissionTabs';
import PaginationControls from '@/components/admin/paginationControls';
import ExportSubmissionsButton from '@/components/admin/exportSubmissionsButton';

export default function SubmissionsInbox({
  submissions,
  total,
  pageCount,
  currentPage,
  params,
}) {
  return (
    <>
      <PageHeader
        title="Submissions inbox"
        description="Review prayer requests, volunteer applications, and event registrations."
        action={
          <ExportSubmissionsButton
            filters={{
              tab: params.tab,
              search: params.search,
              status: params.status,
              urgency: params.urgency,
            }}
          />
        }
      />

      <section className="flex flex-col gap-6">
        <Callout
          title="Private workspace"
          description="Submissions are not published. Restrict CSV exports to authorised staff."
        />

        <SubmissionTabs tab={params.tab} params={params} />

        <SubmissionFilters
          search={params.search}
          status={params.status}
          urgency={params.urgency}
          params={params}
        />

        <SectionCard>
          <div className="overflow-hidden rounded-[9px] border border-admin-border bg-white">
            {submissions.length === 0 ? (
              <EmptyState
                title="No submissions yet"
                description="New submissions will appear here automatically."
              />
            ) : (
              <Table>
                <TableHeader className="bg-admin-panel">
                  <TableRow>
                    <TableHead
                      className="h-auto px-4 py-[11px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-muted text-left"
                      scope="col"
                    >
                      Submission
                    </TableHead>
                    <TableHead
                      className="px-4 py-[11px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-muted text-left"
                      scope="col"
                    >
                      Submitted
                    </TableHead>
                    <TableHead
                      className="px-4 py-[11px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-muted text-left"
                      scope="col"
                    >
                      Status
                    </TableHead>
                    <TableHead
                      className="px-4 py-[11px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-muted text-right"
                      scope="col"
                    >
                      Record actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {submissions.map((submission) => {
                    const Icon = submissionTypeIcons[submission.type];

                    return (
                      <TableRow key={submission.id}>
                        <TableCell className="px-4 py-[12px] whitespace-normal">
                          <Link
                            href={`${routes.adminSubmissionDetails(
                              submission.id
                            )}?type=${submission.type}`}
                            className="flex items-start gap-8"
                          >
                            <div className="flex flex-col gap-2 min-w-0">
                              <p className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
                                {submission.title}
                              </p>
                              <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                                {submission.label} ·
                                {formatDate(submission.createdAt)}
                              </p>
                            </div>
                          </Link>
                        </TableCell>
                        <TableCell className="px-4 py-[12px]">
                          <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                            {submission.date}
                          </p>
                        </TableCell>
                        <TableCell className="px-4 py-[12px]">
                          <StatusBadge
                            status={submission.tag}
                            urgent={submission.urgent}
                          />
                        </TableCell>
                        <TableCell className="px-4 py-[12px] text-right">
                          <Link
                            href={`${routes.adminSubmissionDetails(
                              submission.id
                            )}?type=${submission.type}`}
                            className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:underline"
                          >
                            Open
                          </Link>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </div>
          {submissions.length > 0 && (
            <PaginationControls
              params={params}
              currentPage={currentPage}
              total={total}
            />
          )}
        </SectionCard>
      </section>
    </>
  );
}
