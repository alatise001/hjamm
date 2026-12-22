import Link from 'next/link';
import { ExternalLink, GripVertical, Plus } from 'lucide-react';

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
import MinistryFilters from '@/components/admin/ministryFilters';
import MinistryTabs from '@/components/admin/ministryTabs';
import PaginationControls from '@/components/admin/paginationControls';

export default function MinistriesInbox({
  ministries,
  total,
  pageCount,
  currentPage,
  params,
  notice,
}) {
  return (
    <>
      <PageHeader
        title="Ministries"
        description="Manage ministry profiles and their order on Home and Ministries."
        action={
          <Link
            href={routes.adminNewMinistry}
            className="flex items-center gap-7 rounded-[7px] bg-admin-red px-[11px] py-[8px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
          >
            <Plus aria-hidden="true" className="size-4" />
            Add ministry
          </Link>
        }
      />

      <section className="flex flex-col gap-6">
        {notice && (
          <section className="flex items-center gap-7 rounded-[7px] px-[13px] py-[10px] bg-[#E5F1E9] text-[#225943]">
            <div className="flex flex-col gap-2">
              <p className="font-switzer text-[13px] font-semibold leading-[18px]">
                Ministry published
              </p>
              <p className="font-switzer text-[13px] leading-[18px]">
                {notice.name} is visible on Home and Ministries.
              </p>
            </div>
          </section>
        )}

        <MinistryTabs tab={params.visibility} params={params} />

        <MinistryFilters
          search={params.search}
          visibility={params.visibility}
          params={params}
        />

        <SectionCard>
          <div className="overflow-hidden rounded-[9px] border border-admin-border bg-white">
            {ministries.length === 0 ? (
              <EmptyState
                title="No ministries found"
                description="Try a different search or filter, or add a new ministry."
              />
            ) : (
              <Table>
                <TableHeader className="bg-admin-panel">
                  <TableRow className=" flex justify-between">
                    <TableHead className="h-auto px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Ministry
                    </TableHead>
                    <TableHead className="px-4 py-[11px]  font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Coordinator
                    </TableHead>
                    <TableHead className="px-4 py-[11px]  font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Meeting schedule
                    </TableHead>
                    <TableHead className="px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Visibility
                    </TableHead>
                    <TableHead className="px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                      Record actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ministries.map((ministry) => (
                    <TableRow key={ministry.id}>
                      <TableCell className="px-4 py-[12px]">
                        <div className="flex items-center gap-8">
                          <GripVertical
                            aria-hidden="true"
                            className="size-4 shrink-0 text-admin-muted"
                          />
                          <div className="flex flex-col gap-2 min-w-0">
                            <p className="truncate font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                              {ministry.name}
                            </p>
                            <p className="truncate font-switzer text-[12px] leading-[17px] text-admin-muted">
                              Position {ministry.sortOrder}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[155px]">
                        <p className="truncate font-switzer text-[12px] leading-[17px] text-admin-muted">
                          {ministry.coordinatorName || '—'}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[200px]">
                        <p className="truncate font-switzer text-[12px] leading-[17px] text-admin-muted">
                          {ministry.meetingSchedule || '—'}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[101px]">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${
                            ministry.isVisible
                              ? 'bg-[#E5F1E9] text-[#225943]'
                              : 'bg-[#F5F1ED] text-[#4B5563]'
                          }`}
                        >
                          {ministry.isVisible ? 'Visible' : 'Hidden'}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[65px]">
                        <Link
                          href={routes.adminEditMinistry(ministry.id)}
                          className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:underline"
                        >
                          Edit
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
          {total > 0 && (
            <PaginationControls
              params={params}
              currentPage={currentPage}
              total={total}
            />
          )}
        </SectionCard>

        <Callout
          title="Display order"
          description="Drag the handles to reorder ministry profiles on the website."
          icon="externalLink"
        />
      </section>
    </>
  );
}
