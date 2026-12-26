import Link from 'next/link';
import { Plus } from 'lucide-react';

import { routes } from '@/routes';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Callout from '@/components/admin/callout';
import EmptyState from '@/components/admin/emptyState';
import PageHeader from '@/components/admin/pageHeader';
import MinistryFilters from '@/components/admin/ministryFilters';
import MinistryTabs from '@/components/admin/ministryTabs';
import PaginationControls from '@/components/admin/paginationControls';

const headerClass =
  'h-11 px-4 py-3 font-switzer text-[12px] font-semibold text-admin-ink';
const cellClass = 'h-[55px] px-4 py-2';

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
          <Button asChild variant="admin" size="sm">
            <Link href={routes.adminNewMinistry}>
              <Plus aria-hidden="true" className="size-4" />
              Add ministry
            </Link>
          </Button>
        }
      />

      <section className="mt-5 flex flex-col gap-4">
        {notice && (
          <section
            role="status"
            className="rounded-[7px] border border-[#CFE3D6] bg-[#E5F1E9] px-[13px] py-[10px] text-[#225943]"
          >
            <p className="font-switzer text-[13px] font-semibold leading-[18px]">
              Ministry published
            </p>
            <p className="font-switzer text-[13px] leading-[18px]">
              {notice.name} is visible on Home and Ministries.
            </p>
          </section>
        )}

        <MinistryTabs tab={params.visibility} params={params} />
        <MinistryFilters
          search={params.search}
          visibility={params.visibility}
          params={params}
        />

        <div className="overflow-hidden rounded-[9px] border border-admin-border bg-white">
          {ministries.length === 0 ? (
            <EmptyState
              title="No ministries found"
              description="Try a different search or filter, or add a new ministry."
            />
          ) : (
            <Table className="table-fixed">
              <TableHeader className="bg-[#F5F1ED]">
                <TableRow className="hover:bg-[#F5F1ED]">
                  <TableHead className={`${headerClass} w-[34%]`}>
                    Ministry
                  </TableHead>
                  <TableHead className={`${headerClass} w-[20%]`}>
                    Coordinator
                  </TableHead>
                  <TableHead className={`${headerClass} w-[25%]`}>
                    Meeting schedule
                  </TableHead>
                  <TableHead className={`${headerClass} w-[11%]`}>
                    Visibility
                  </TableHead>
                  <TableHead className={`${headerClass} w-[10%] text-right`}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ministries.map((ministry) => (
                  <TableRow key={ministry.id} className="hover:bg-[#FAF8F5]">
                    <TableCell className={cellClass}>
                      <p className="truncate font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                        {ministry.name}
                      </p>
                      <p className="mt-0.5 font-switzer text-[11px] leading-[15px] text-admin-muted">
                        Position {ministry.sortOrder}
                      </p>
                    </TableCell>
                    <TableCell
                      className={`${cellClass} truncate font-switzer text-[12px] text-admin-muted`}
                    >
                      {ministry.coordinatorName || '—'}
                    </TableCell>
                    <TableCell
                      className={`${cellClass} truncate font-switzer text-[12px] text-admin-muted`}
                    >
                      {ministry.meetingSchedule || '—'}
                    </TableCell>
                    <TableCell className={cellClass}>
                      <Badge
                        variant="outline"
                        className={`border-transparent rounded-full px-2.5 py-0.5 font-switzer text-[11px] font-semibold ${
                          ministry.isVisible
                            ? 'bg-[#E5F1E9] text-[#225943]'
                            : 'bg-[#F5F1ED] text-[#4B5563]'
                        }`}
                      >
                        {ministry.isVisible ? 'Visible' : 'Hidden'}
                      </Badge>
                    </TableCell>
                    <TableCell className={`${cellClass} text-right`}>
                      <Link
                        href={routes.adminEditMinistry(ministry.id)}
                        className="font-switzer text-[12px] font-semibold text-admin-red hover:underline"
                      >
                        Edit
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {total > 0 && (
            <PaginationControls
              params={params}
              currentPage={currentPage}
              total={total}
              pageCount={pageCount}
            />
          )}
        </div>

        <Callout
          title="Display order"
          description="Edit a ministry to change its display order on the website."
          icon="externalLink"
        />
      </section>
    </>
  );
}
