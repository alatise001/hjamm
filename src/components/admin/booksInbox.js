import Link from 'next/link';
import Image from 'next/image';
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
import Callout from '@/components/admin/callout';
import EmptyState from '@/components/admin/emptyState';
import PageHeader from '@/components/admin/pageHeader';
import SectionCard from '@/components/admin/sectionCard';
import PaginationControls from '@/components/admin/paginationControls';
import BooksFilters from '@/components/admin/booksFilters';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const headerClass =
  'h-11 px-4 py-3 font-switzer text-[12px] font-semibold text-admin-ink';
const cellClass = 'h-[52px] px-4 py-2';

export default function BooksInbox({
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
        title="Books"
        description="Curate the Books page and featured books on Home."
        action={
          <Button asChild variant="admin" size="sm">
            <Link href={routes.adminNewBook}>
              <Plus aria-hidden="true" className="size-4" />
              Add book
            </Link>
          </Button>
        }
      />

      <section className="mt-5 flex flex-col gap-4">
        {notice && (
          <section className="flex items-center gap-4 rounded-[7px] px-[13px] py-[10px] bg-[#E5F1E9] text-[#225943]">
            <div className="flex flex-col gap-1">
              <p className="font-switzer text-[13px] font-semibold leading-[18px]">
                Book {notice.action === 'created' ? 'added' : 'updated'}
              </p>
              <p className="font-switzer text-[13px] leading-[18px]">
                {notice.name} was {notice.action === 'created' ? 'added' : 'updated'} with visibility {notice.visibility}.
              </p>
            </div>
          </section>
        )}

        <BooksFilters
          search={params.search}
          tab={params.tab}
          order={params.order}
          params={params}
        />

        <SectionCard className="overflow-hidden py-0">
          {entries.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table className="table-fixed">
                  <TableHeader className="bg-admin-panel">
                    <TableRow className="hover:bg-admin-panel">
                      <TableHead className={`${headerClass} w-[43%]`}>
                        Book
                      </TableHead>
                      <TableHead className={`${headerClass} w-[21%]`}>
                        Author
                      </TableHead>
                      <TableHead className={`${headerClass} w-[14%]`}>
                        Price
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
                          <div className="flex items-center gap-3">
                            {entry.coverImageUrl ? (
                              <Image
                                src={entry.coverImageUrl}
                                alt=""
                                width={30}
                                height={39}
                                unoptimized
                                className="rounded-[3px] object-cover"
                              />
                            ) : (
                              <span className="h-[39px] w-[30px] rounded-[3px] bg-admin-panel" />
                            )}
                            <div className="flex min-w-0 flex-col gap-1">
                              <span className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
                                {entry.title}
                              </span>
                              <span className="font-switzer text-[11px] leading-[15px] text-admin-muted">
                                Position {entry.sortOrder}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className={cellClass}>
                          <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                            {entry.author || '—'}
                          </span>
                        </TableCell>
                        <TableCell className={cellClass}>
                          <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                            {entry.currency === 'USD' ? '$' : '₦'}
                            {Number(entry.price).toLocaleString('en-US', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </span>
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
                            href={routes.adminEditBook(entry.id)}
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
              title="No books found."
              description="Add a book or adjust your search and filters."
            />
          )}
        </SectionCard>

        <Callout
          title="Purchases happen off-site"
          description="Each visible book can link to its own external purchase page."
          icon="externalLink"
        />
      </section>
    </>
  );
}
