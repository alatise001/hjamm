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
          <Link
            href={routes.adminNewLiturgicalSession}
            className="flex items-center gap-7 rounded-[7px] bg-admin-red px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
          >
            Add session
          </Link>
        }
      />

      <section className="flex flex-col gap-6">
        {notice && (
          <section className="flex items-center gap-4 rounded-[7px] px-[13px] py-[10px] bg-[#E5F1E9] text-[#225943]">
            <div className="flex flex-col gap-1">
              <p className="font-switzer text-[13px] font-semibold leading-[18px]">
                Session {notice.visibility === 'published' ? 'published' : 'saved as draft'}
              </p>
              <p className="font-switzer text-[13px] leading-[18px]">
                {notice.name} {notice.visibility === 'published' ? 'is visible in Live Events.' : 'saved as a draft.'}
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

        <SectionCard className="overflow-hidden">
          {entries.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-admin-panel">
                    <TableRow>
                      <TableHead className="px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                        Session
                      </TableHead>
                      <TableHead className="px-4 py-[11px] w-[112px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                        Time (WAT)
                      </TableHead>
                      <TableHead className="px-4 py-[11px] w-[165px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                        Recurrence
                      </TableHead>
                      <TableHead className="px-4 py-[11px] w-[107px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                        Status
                      </TableHead>
                      <TableHead className="px-4 py-[11px] w-[65px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                        Record actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries.map((entry) => (
                      <TableRow key={entry.id} className="h-auto border-b border-admin-border">
                        <TableCell className="px-4 py-[12px]">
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
                        <TableCell className="px-4 py-[12px] w-[112px]">
                          <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                            {entry.time}
                          </span>
                        </TableCell>
                        <TableCell className="px-4 py-[12px] w-[165px]">
                          <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                            {entry.recurrence}
                          </span>
                        </TableCell>
                        <TableCell className="px-4 py-[12px] w-[107px]">
                          {entry.isActive ? (
                            <span className="rounded-full bg-admin-success-bg text-admin-success-text px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px]">
                              Published
                            </span>
                          ) : (
                            <span className="rounded-full bg-admin-draft-bg text-admin-draft-text px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px]">
                              Draft
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-[12px] w-[65px]">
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
          description="Times are shown in Africa/Lagos (UTC+1). Set the timezone when editing an entry."
          icon="externalLink"
        />
      </section>
    </>
  );
}
