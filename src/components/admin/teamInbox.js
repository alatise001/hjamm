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

function padOrder(value) {
  return String(value ?? 0).padStart(2, '0');
}

function TestimonialStatus({ status }) {
  const styles =
    status === 'APPROVED'
      ? 'bg-[#E5F1E9] text-[#225943]'
      : status === 'PENDING'
        ? 'bg-[#F7EFDB] text-[#765318]'
        : 'bg-[#F5F1ED] text-[#4B5563]';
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
          <Link
            href={routes.adminNewTeam}
            className="flex items-center gap-[7px] rounded-[7px] bg-admin-red px-[11px] py-[8px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
          >
            <Plus aria-hidden="true" className="size-4" />
            Add profile
          </Link>
        }
      />

      <section className="flex flex-col gap-6">
        {notice && (
          <div className="flex items-center gap-7 rounded-[7px] bg-[#E5F1E9] px-[13px] py-[10px] text-[#225943]">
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
          <div className="flex items-center gap-7 rounded-[7px] bg-[#E5F1E9] px-[13px] py-[10px] text-[#225943]">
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

        <SectionCard>
          <div className="overflow-hidden rounded-[9px] border border-admin-border bg-white">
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
              <Table>
                <TableHeader className="bg-[#F5F1ED]">
                  <TableRow>
                    <TableHead className="h-auto px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Author
                    </TableHead>
                    <TableHead className="px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Quote
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[85px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Order
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[110px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Status
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[60px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Record actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="px-4 py-[12px]">
                        <div className="flex min-w-0 flex-col gap-2">
                          <p className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C]">
                            {entry.authorName}
                          </p>
                          <p className="truncate font-switzer text-[11px] leading-[15px] text-[#4B5563]">
                            {entry.authorRole || 'Testimonial'}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-[12px]">
                        <p
                          className="truncate font-switzer text-[12px] leading-[17px] text-[#2C2C2C]"
                          title={entry.quote}
                        >
                          &ldquo;{entry.quote}&rdquo;
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[85px]">
                        <p className="font-switzer text-[12px] leading-[17px] text-[#2C2C2C]">
                          {padOrder(entry.sortOrder)}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[110px]">
                        <TestimonialStatus status={entry.status} />
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[60px]">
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
              <Table>
                <TableHeader className="bg-[#F5F1ED]">
                  <TableRow>
                    <TableHead className="h-auto px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Profile
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[201px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Role
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[85px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Order
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[110px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Visibility
                    </TableHead>
                    <TableHead className="px-4 py-[11px] w-[60px] font-switzer text-[12px] font-semibold leading-[17px] text-[#4B5563]">
                      Record actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="px-4 py-[12px]">
                        <div className="flex items-center gap-[8px]">
                          {entry.photoUrl ? (
                            <Image
                              src={entry.photoUrl}
                              alt=""
                              width={30}
                              height={30}
                              className="size-[30px] shrink-0 rounded-[15px] object-cover"
                            />
                          ) : (
                            <div className="flex size-[30px] shrink-0 items-center justify-center rounded-[15px] bg-[#F5F1ED] font-switzer text-[12px] font-semibold text-[#4B5563]">
                              {entry.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div className="flex min-w-0 flex-col gap-2">
                            <p className="truncate font-switzer text-[13px] font-semibold leading-[18px] text-[#2C2C2C]">
                              {entry.name}
                            </p>
                            <p className="truncate font-switzer text-[11px] leading-[15px] text-[#4B5563]">
                              {entry.bio || 'About Us page'}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[201px]">
                        <p className="truncate font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                          {entry.title}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[85px]">
                        <p className="font-switzer text-[12px] leading-[17px] text-[#2C2C2C]">
                          {padOrder(entry.sortOrder)}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[110px]">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px] ${
                            entry.isVisible
                              ? 'bg-[#E5F1E9] text-[#225943]'
                              : 'bg-[#F5F1ED] text-[#4B5563]'
                          }`}
                        >
                          {entry.isVisible ? 'Visible' : 'Hidden'}
                        </span>
                      </TableCell>
                      <TableCell className="px-4 py-[12px] w-[60px]">
                        <Link
                          href={routes.adminEditTeam(entry.id)}
                          className="font-switzer text-[13px] font-semibold leading-[18px] text-[#8B3A3A] hover:underline"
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
          <div className="flex items-center gap-[10px] rounded-[8px] bg-[#F5F1ED] px-[13px] py-[11px]">
            <ExternalLink
              aria-hidden="true"
              className="size-4 shrink-0 text-[#722F2F]"
            />
            <div className="flex flex-col gap-2">
              <p className="font-switzer text-[12px] font-semibold leading-[17px] text-[#722F2F]">
                Testimonials awaiting review
              </p>
              <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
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