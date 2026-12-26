import Link from 'next/link';

import { routes } from '@/routes';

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
import LiturgicalScheduleFilters from '@/components/admin/liturgicalScheduleFilters';
import LiturgicalScheduleTabs from '@/components/admin/liturgicalScheduleTabs';
import PaginationControls from '@/components/admin/paginationControls';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const headerClass = 'h-11 px-4 py-3 font-switzer text-[12px] font-semibold text-admin-ink';
const cellClass = 'h-[55px] px-4 py-2';

export default function LiturgicalSessionsInbox({
  entries,
  total,
  pageCount,
  currentPage,
  params,
  notice,
}) {
  return (
    <>
      <PageHeader
        title="Liturgical schedule"
        description="Manage the recurring live sessions featured on Home."
        action={
          <Button asChild variant="admin" size="sm">
            <Link href={routes.adminNewLiturgicalSession}>Add session</Link>
          </Button>
        }
      />

      <section className="mt-5 flex flex-col gap-4">
        {notice && (
          <section className="flex items-center gap-4 rounded-[7px] bg-admin-success-bg px-[13px] py-[10px] text-admin-success-text">
            <div className="flex flex-col gap-1">
              <p className="font-switzer text-[13px] font-semibold leading-[18px]">
                Session{' '}
                {notice.visibility === 'published'
                  ? 'published'
                  : 'saved as draft'}
              </p>
              <p className="font-switzer text-[13px] leading-[18px]">
                {notice.name}{' '}
                {notice.visibility === 'published'
                  ? 'is visible in Live Events.'
                  : 'saved as a draft.'}
              </p>
            </div>
          </section>
        )}

        <LiturgicalScheduleTabs tab={params.tab} params={params} />

        <LiturgicalScheduleFilters
          search={params.search}
          tab={params.tab}
          status={params.status}
          params={params}
        />

        <SectionCard className="overflow-hidden py-0">
          {entries.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table className="table-fixed">
                  <TableHeader className="bg-admin-panel">
                    <TableRow className="hover:bg-admin-panel">
                      <TableHead className={`${headerClass} w-[39%]`}>
                        Session
                      </TableHead>
                      <TableHead className={`${headerClass} w-[15%]`}>
                        Time
                      </TableHead>
                      <TableHead className={`${headerClass} w-[24%]`}>
                        Recurrence
                      </TableHead>
                      <TableHead className={`${headerClass} w-[12%]`}>
                        Status
                      </TableHead>
                      <TableHead className={`${headerClass} w-[10%] text-right`}>
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries.map((entry) => (
                      <TableRow key={entry.id} className="border-b border-admin-border">
                        <TableCell className={cellClass}>
                          <div className="flex flex-col gap-2">
                            <span className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
                              {entry.title}
                            </span>
                            {entry.description && (
                              <span className="font-switzer text-[11px] leading-[15px] text-admin-muted">
                                {entry.description}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className={cellClass}>
                          <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                            {entry.time}
                          </span>
                        </TableCell>
                        <TableCell className={cellClass}>
                          <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                            {entry.recurrence}
                          </span>
                        </TableCell>
                        <TableCell className={cellClass}>
                          <Badge
                            variant="outline"
                            className={`border-transparent rounded-full px-2.5 py-0.5 font-switzer text-[11px] font-semibold ${
                              entry.isActive
                                ? 'bg-admin-success-bg text-admin-success-text'
                                : 'bg-admin-draft-bg text-admin-draft-text'
                            }`}
                          >
                            {entry.isActive ? 'Published' : 'Draft'}
                          </Badge>
                        </TableCell>
                        <TableCell className={`${cellClass} text-right`}>
                          <Link
                            href={routes.adminEditLiturgicalSession(entry.id)}
                            className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:underline"
                          >
                            Edit
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {total > 0 && (
                <PaginationControls
                  params={params}
                  currentPage={currentPage}
                  total={total}
                  pageCount={pageCount}
                />
              )}
            </>
          ) : (
            <EmptyState
              title="No sessions found."
              description="Add a session or adjust your search and filters."
            />
          )}
        </SectionCard>

        <Callout
          title="Schedule timezone"
          description="Times retain the timezone selected for each entry. Visitors see the next occurrence in their own local timezone."
          icon="externalLink"
        />
      </section>
    </>
  );
}
