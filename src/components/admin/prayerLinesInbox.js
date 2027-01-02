import Link from 'next/link';
import { Phone, Plus } from 'lucide-react';

import { routes } from '@/routes';
import { meetingPlatformMeta } from '@/lib/prayerLineConstants';
import MeetingPlatformIcon from '@/components/meetingPlatformIcon';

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
import PrayerLineFilters from '@/components/admin/prayerLineFilters';
import PrayerLineToggle from '@/components/admin/prayerLineToggle';
import PaginationControls from '@/components/admin/paginationControls';
import { Button } from '@/components/ui/button';

const headerClass = 'h-11 px-4 py-3 font-switzer text-[12px] font-semibold text-admin-ink';
const cellClass = 'h-[55px] px-4 py-2';

export default function PrayerLinesInbox({
  lines,
  total,
  pageCount,
  currentPage,
  params,
  notice,
}) {
  return (
    <>
      <PageHeader
        title="Prayer lines"
        description="Manage dial-in information and availability on Live Prayers."
        action={
          <Button asChild variant="admin" size="sm">
            <Link href={routes.adminNewPrayerLine}>
              <Plus aria-hidden="true" className="size-4" />
              Add prayer line
            </Link>
          </Button>
        }
      />

      <section className="mt-5 flex flex-col gap-4">
        {notice && (
          <section className="flex items-center gap-4 rounded-[7px] px-[13px] py-[10px] bg-[#E5F1E9] text-[#225943]">
            <div className="flex flex-col gap-1">
              <p className="font-switzer text-[13px] font-semibold leading-[18px]">
                Prayer line {notice.action === 'created' ? 'added' : 'updated'}
              </p>
              <p className="font-switzer text-[13px] leading-[18px]">
                {notice.name} was {notice.action === 'created' ? 'added' : 'updated'} with public visibility {notice.visibility === 'active' ? 'on' : 'off'}.
              </p>
            </div>
          </section>
        )}

        <PrayerLineFilters search={params.search} availability={params.availability} params={params} />

        <div className="overflow-hidden rounded-[9px] border border-admin-border bg-white">
          {lines.length > 0 ? (
            <Table className="table-fixed">
                <TableHeader className="bg-[#F5F1ED]">
                  <TableRow className="hover:bg-[#F5F1ED]">
                    <TableHead className={`${headerClass} w-[34%]`}>
                      Prayer line
                    </TableHead>
                    <TableHead className={`${headerClass} w-[19%]`}>
                      Frequency
                    </TableHead>
                    <TableHead className={`${headerClass} w-[28%]`}>
                      Join details
                    </TableHead>
                    <TableHead className={`${headerClass} w-[12%]`}>
                      Availability
                    </TableHead>
                    <TableHead className={`${headerClass} w-[7%] text-right`}>
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lines.map((line) => (
                    <TableRow key={line.id}>
                      <TableCell className={cellClass}>
                        <div className="flex flex-col gap-2">
                          <span className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
                            {line.name}
                          </span>
                          <span className="font-switzer text-[11px] leading-[15px] text-admin-muted">
                            {line.scheduleNote || 'No schedule note'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className={`${cellClass} truncate`}>
                        <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                          {line.frequencyDisplay}
                        </span>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <div className="flex min-w-0 flex-col gap-1.5">
                          {line.dialNumber && (
                            <span className="flex min-w-0 items-center gap-2 font-switzer text-[13px] leading-[18px] text-admin-ink">
                              <Phone
                                aria-hidden="true"
                                className="size-4 shrink-0 text-admin-muted"
                              />
                              <span className="truncate">
                                {line.dialNumber}
                              </span>
                            </span>
                          )}
                          {line.meetingUrl && (
                            <span
                              title={line.meetingUrl}
                              className="flex min-w-0 items-center gap-2 font-switzer text-[13px] leading-[18px] text-admin-ink"
                            >
                              <MeetingPlatformIcon
                                platform={line.meetingPlatform || 'OTHER'}
                                className="size-4 shrink-0 text-admin-muted"
                              />
                              <span className="shrink-0 font-semibold">
                                {meetingPlatformMeta(line.meetingPlatform).label}
                              </span>
                              <span className="truncate text-[11px] text-admin-muted">
                                {line.meetingUrl}
                              </span>
                            </span>
                          )}
                          {line.accessCode && (
                            <span className="font-switzer text-[11px] leading-[15px] text-admin-muted">
                              Access code: {line.accessCode}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <PrayerLineToggle
                          lineId={line.id}
                          isActive={line.isActive}
                        />
                      </TableCell>
                      <TableCell className={`${cellClass} text-right`}>
                        <Link
                          href={routes.adminEditPrayerLine(line.id)}
                          className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:underline"
                        >
                          Edit
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
          ) : (
            <EmptyState
              title="No prayer lines found."
              description="Add a prayer line or adjust your search and filters."
            />
          )}
        </div>

        {total > 0 && (
          <PaginationControls
            params={params}
            currentPage={currentPage}
            total={total}
            pageCount={pageCount}
          />
        )}

        <Callout
          title="Live Prayers page"
          description="Only switched-on prayer lines are shown publicly. Phone numbers above are examples."
          icon="externalLink"
        />
      </section>
    </>
  );
}