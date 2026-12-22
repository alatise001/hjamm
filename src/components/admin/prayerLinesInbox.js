import Link from 'next/link';
import { ExternalLink, Phone, Plus } from 'lucide-react';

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
import PrayerLineFilters from '@/components/admin/prayerLineFilters';
import PrayerLineToggle from '@/components/admin/prayerLineToggle';
import PaginationControls from '@/components/admin/paginationControls';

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
          <Link
            href={routes.adminNewPrayerLine}
            className="flex items-center gap-7 rounded-[7px] bg-admin-red px-[11px] py-[8px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
          >
            <Plus aria-hidden="true" className="size-4" />
            Add prayer line
          </Link>
        }
      />

      <section className="flex flex-col gap-6">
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

        <SectionCard className="overflow-hidden">
          {lines.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-[#F5F1ED]">
                  <TableRow>
                    <TableHead className="px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Prayer line
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[150px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Frequency
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[220px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Dial-in / access code
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[113px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Availability
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[60px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Record actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lines.map((line) => (
                    <TableRow key={line.id} className="h-auto">
                      <TableCell className="px-4 py-[12px]">
                        <div className="flex flex-col gap-2">
                          <span className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
                            {line.name}
                          </span>
                          <span className="font-switzer text-[11px] leading-[15px] text-admin-muted">
                            {line.scheduleNote || 'No schedule note'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[150px]">
                        <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                          {line.frequencyDisplay}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[220px]">
                        <div className="flex flex-col gap-2">
                          <span className="flex items-center gap-7 font-switzer text-[13px] leading-[18px] text-admin-ink">
                            <Phone aria-hidden="true" className="size-4 text-admin-muted" />
                            {line.dialNumber}
                          </span>
                          <span className="font-switzer text-[11px] leading-[15px] text-admin-muted">
                            Access code: {line.accessCode}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[113px]">
                        <PrayerLineToggle
                          lineId={line.id}
                          isActive={line.isActive}
                        />
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[60px]">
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
            </div>
          ) : (
            <EmptyState
              title="No prayer lines found."
              description="Add a prayer line or adjust your search and filters."
            />
          )}
        </SectionCard>

        {total > 0 && (
          <PaginationControls
            params={params}
            currentPage={currentPage}
            total={total}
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