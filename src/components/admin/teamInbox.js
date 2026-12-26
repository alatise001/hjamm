import Image from 'next/image';
import Link from 'next/link';
import { ExternalLink, Plus } from 'lucide-react';

import { routes } from '@/routes';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import EmptyState from '@/components/admin/emptyState';
import PageHeader from '@/components/admin/pageHeader';
import SectionCard from '@/components/admin/sectionCard';
import PaginationControls from '@/components/admin/paginationControls';
import TeamTabs from '@/components/admin/teamTabs';
import TeamFilters from '@/components/admin/teamFilters';
import TestimonialActions from '@/components/admin/testimonialActions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const headerClass =
  'h-11 px-4 py-3 font-switzer text-[12px] font-semibold text-admin-ink';
const cellClass = 'h-[52px] px-4 py-2';

function padOrder(value) {
  return String(value ?? 0).padStart(2, '0');
}

function TestimonialStatus({ status }) {
  const styles =
    status === 'APPROVED'
      ? 'bg-admin-success-bg text-admin-success-text'
      : status === 'PENDING'
        ? 'bg-admin-draft-bg text-admin-draft-text'
        : 'bg-admin-panel text-admin-muted';
  const label =
    status === 'APPROVED' ? 'Approved' : status === 'PENDING' ? 'Pending' : 'Hidden';

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${styles}`}
    >
      {label}
    </span>
  );
}

export default function TeamInbox({
  entries,
  total,
  pageCount,
  currentPage,
  pendingCount,
  params,
  notice,
  testimonialNotice,
}) {
  const isTestimonials = params.tab === 'testimonials';

  return (
    <>
      <PageHeader
        title="Team and testimonials"
        description="Manage leadership profiles and moderate testimonials for About Us."
        action={
          <Button asChild variant="admin" size="sm">
            <Link href={routes.adminNewTeam}>
              <Plus aria-hidden="true" className="size-4" />
              Add profile
            </Link>
          </Button>
        }
      />

      <section className="mt-5 flex flex-col gap-4">
        {notice && (
          <div className="flex items-center gap-7 rounded-[7px] bg-admin-success-bg px-[13px] py-[10px] text-admin-success-text">
            <div className="flex flex-col gap-2">
              <p className="font-switzer text-[13px] font-semibold leading-[18px]">
                {notice.action === 'created' ? 'Profile created' : 'Profile updated'}
              </p>
              <p className="font-switzer text-[13px] leading-[18px]">
                {notice.name}{' '}
                {notice.visibility ? 'is visible' : 'is saved as a draft'}.
              </p>
            </div>
          </div>
        )}

        {testimonialNotice && (
          <div className="flex items-center gap-7 rounded-[7px] bg-admin-success-bg px-[13px] py-[10px] text-admin-success-text">
            <p className="font-switzer text-[13px] font-semibold leading-[18px]">
              Testimonial {testimonialNotice === 'hidden' ? 'hidden' : 'approved'}
            </p>
          </div>
        )}

        <TeamTabs
          tab={params.tab}
          pendingCount={pendingCount}
          params={params}
        />

        <TeamFilters
          search={params.search}
          order={params.order}
          tab={params.tab}
          params={params}
        />

        <SectionCard className="overflow-hidden py-0">
          <div className="overflow-x-auto">
            {entries.length === 0 ? (
              <EmptyState
                title={
                  isTestimonials
                    ? 'No testimonials found'
                    : 'No team profiles found'
                }
                description={
                  isTestimonials
                    ? 'Try a different search or wait for new submissions.'
                    : 'Try a different search or add a new profile.'
                }
              />
            ) : isTestimonials ? (
              <Table className="table-fixed">
                <TableHeader className="bg-admin-panel">
                  <TableRow className="hover:bg-admin-panel">
                    <TableHead className={`${headerClass} w-[26%]`}>
                      Author
                    </TableHead>
                    <TableHead className={`${headerClass} w-[42%]`}>
                      Quote
                    </TableHead>
                    <TableHead className={`${headerClass} w-[10%]`}>
                      Order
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
                        <div className="flex min-w-0 flex-col gap-2">
                          <p className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
                            {entry.authorName}
                          </p>
                          <p className="truncate font-switzer text-[11px] leading-[15px] text-admin-muted">
                            {entry.authorRole || 'Testimonial'}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <p
                          className="truncate font-switzer text-[12px] leading-[17px] text-admin-ink"
                          title={entry.quote}
                        >
                          &ldquo;{entry.quote}&rdquo;
                        </p>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <p className="font-switzer text-[12px] leading-[17px] text-admin-ink">
                          {padOrder(entry.sortOrder)}
                        </p>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <TestimonialStatus status={entry.status} />
                      </TableCell>
                      <TableCell className={`${cellClass} text-right`}>
                        <TestimonialActions
                          id={entry.id}
                          status={entry.status}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <Table className="table-fixed">
                <TableHeader className="bg-admin-panel">
                  <TableRow className="hover:bg-admin-panel">
                    <TableHead className={`${headerClass} w-[43%]`}>
                      Profile
                    </TableHead>
                    <TableHead className={`${headerClass} w-[25%]`}>
                      Role
                    </TableHead>
                    <TableHead className={`${headerClass} w-[10%]`}>
                      Order
                    </TableHead>
                    <TableHead className={`${headerClass} w-[14%]`}>
                      Visibility
                    </TableHead>
                    <TableHead className={`${headerClass} w-[8%] text-right`}>
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry) => (
                    <TableRow key={entry.id} className="border-b border-admin-border">
                      <TableCell className={cellClass}>
                        <div className="flex items-center gap-[8px]">
                          {entry.photoUrl ? (
                            <Image
                              src={entry.photoUrl}
                              alt=""
                              width={30}
                              height={30}
                              unoptimized
                              className="size-[30px] shrink-0 rounded-[15px] object-cover"
                            />
                          ) : (
                            <div className="flex size-[30px] shrink-0 items-center justify-center rounded-[15px] bg-admin-panel font-switzer text-[12px] font-semibold text-admin-muted">
                              {entry.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="flex min-w-0 flex-col gap-2">
                            <p className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
                              {entry.name}
                            </p>
                            <p className="truncate font-switzer text-[11px] leading-[15px] text-admin-muted">
                              {entry.bio || 'About Us page'}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <p className="truncate font-switzer text-[12px] leading-[17px] text-admin-muted">
                          {entry.title}
                        </p>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <p className="font-switzer text-[12px] leading-[17px] text-admin-ink">
                          {padOrder(entry.sortOrder)}
                        </p>
                      </TableCell>
                      <TableCell className={cellClass}>
                        <Badge
                          variant="outline"
                          className={`rounded-full border-transparent px-2.5 py-0.5 font-switzer text-[11px] font-semibold ${
                            entry.isVisible
                              ? 'bg-admin-success-bg text-admin-success-text'
                              : 'bg-admin-draft-bg text-admin-draft-text'
                          }`}
                        >
                          {entry.isVisible ? 'Visible' : 'Hidden'}
                        </Badge>
                      </TableCell>
                      <TableCell className={`${cellClass} text-right`}>
                        <Link
                          href={routes.adminEditTeam(entry.id)}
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
              pageCount={pageCount}
            />
          )}
        </SectionCard>

        {!isTestimonials && pendingCount > 0 && (
          <div className="flex items-center gap-[10px] rounded-[8px] bg-admin-panel px-[13px] py-[11px]">
            <ExternalLink
              aria-hidden="true"
              className="size-4 shrink-0 text-admin-red-dark"
            />
            <div className="flex flex-col gap-2">
              <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red-dark">
                Testimonials awaiting review
              </p>
              <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                {pendingCount} pending testimonials. Open the Testimonials tab to
                approve or hide them.
              </p>
            </div>
          </div>
        )}
      </section>
    </>
  );
}