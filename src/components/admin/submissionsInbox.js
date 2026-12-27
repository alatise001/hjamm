import Link from 'next/link';
import { Download } from 'lucide-react';

import { routes } from '@/routes';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import PaginationControls from '@/components/admin/paginationControls';
import SubmissionFilters from '@/components/admin/submissionFilters';
import SubmissionTabs from '@/components/admin/submissionTabs';

const headerClass =
  'h-11 px-4 py-3 font-switzer text-[12px] font-semibold text-admin-muted';
const cellClass = 'h-[55px] px-4 py-2';

function exportHref(params) {
  const query = new URLSearchParams();
  if (params.tab !== 'all') query.set('type', params.tab);
  if (params.status !== 'all') query.set('status', params.status);
  if (params.urgency !== 'all') query.set('urgency', params.urgency);
  return `${routes.adminSubmissions}/export${query.size ? `?${query}` : ''}`;
}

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
          <Button asChild variant="admin-outline" size="sm">
            <Link href={exportHref(params)}>
              <Download aria-hidden="true" className="size-4" />
              Export CSV
            </Link>
          </Button>
        }
      />

      <section className="mt-5 flex flex-col gap-4">
        <Callout
          title="Private workspace"
          description="Submissions are not published. Restrict CSV exports to authorised staff."
          icon="lock"
        />

        <SubmissionTabs tab={params.tab} params={params} />
        <SubmissionFilters
          search={params.search}
          status={params.status}
          urgency={params.urgency}
          params={params}
        />

        <div className="overflow-hidden rounded-[9px] border border-admin-border bg-white">
          {submissions.length === 0 ? (
            <EmptyState
              title="No submissions found"
              description="Try another filter or check back for new submissions."
            />
          ) : (
            <Table className="table-fixed">
              <TableHeader className="bg-[#F5F1ED]">
                <TableRow className="hover:bg-[#F5F1ED]">
                  <TableHead className={`${headerClass} w-[58%]`}>
                    Submission
                  </TableHead>
                  <TableHead className={`${headerClass} w-[23%]`}>
                    Submitted
                  </TableHead>
                  <TableHead className={`${headerClass} w-[12%]`}>
                    Status
                  </TableHead>
                  <TableHead className={`${headerClass} w-[7%] text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {submissions.map((submission) => (
                  <TableRow key={`${submission.type}-${submission.id}`}>
                    <TableCell className={`${cellClass} whitespace-normal`}>
                      <Link
                        href={`${routes.adminSubmissionDetails(submission.id)}?type=${submission.type}`}
                        className="block min-w-0"
                      >
                        <p className="truncate font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                          {submission.title}
                        </p>
                        <p className="mt-0.5 truncate font-switzer text-[11px] leading-[15px] text-admin-muted">
                          {submission.label} · {submission.name}
                        </p>
                      </Link>
                    </TableCell>
                    <TableCell className={`${cellClass} font-switzer text-[12px] text-admin-muted`}>
                      {submission.date}
                    </TableCell>
                    <TableCell className={cellClass}>
                      <Badge
                        variant="outline"
                        className={`border-transparent rounded-full px-2.5 py-0.5 font-switzer text-[11px] font-semibold ${
                          submission.urgent
                            ? 'bg-[#F6EAE7] text-admin-red-dark'
                            : submission.status === 'HANDLED'
                              ? 'bg-admin-success-bg text-admin-success-text'
                              : 'bg-admin-new-bg text-admin-new-text'
                        }`}
                      >
                        {submission.urgent ? 'Urgent' : submission.statusLabel}
                      </Badge>
                    </TableCell>
                    <TableCell className={`${cellClass} text-right`}>
                      <Link
                        href={`${routes.adminSubmissionDetails(submission.id)}?type=${submission.type}`}
                        className="font-switzer text-[12px] font-semibold text-admin-red hover:underline"
                      >
                        Open
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {submissions.length > 0 && (
            <PaginationControls
              params={params}
              currentPage={currentPage}
              total={total}
              pageCount={pageCount}
            />
          )}
        </div>
      </section>
    </>
  );
}
