import Link from 'next/link';
import Image from 'next/image';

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
          <Link
            href={routes.adminNewBook}
            className="flex items-center gap-7 rounded-[7px] bg-admin-red px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-white"
          >
            Add book
          </Link>
        }
      />

      <section className="flex flex-col gap-6">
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

        <SectionCard className="overflow-hidden">
          {entries.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-[#F5F1ED]">
                    <TableRow>
                      <TableHead className="px-4 py-[11px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                        Book
                      </TableHead>
                      <TableHead className="px-4 py-[11px] w-[160px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                        Author
                      </TableHead>
                      <TableHead className="px-4 py-[11px] w-[80px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                        Price
                      </TableHead>
                      <TableHead className="px-4 py-[11px] w-[107px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink text-left">
                        Visibility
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
                          <div className="flex items-center gap-9">
                            <Image
                              src={entry.coverImageUrl || ''}
                              alt=""
                              width={30}
                              height={39}
                              className="rounded-[3px] object-cover"
                              style={{ objectFit: 'cover' }}
                            />
                            <div className="flex flex-col gap-2">
                              <span className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink">
                                {entry.title}
                              </span>
                              <span className="font-switzer text-[11px] leading-[15px] text-admin-muted">
                                Position {entry.sortOrder}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-[12px] w-[160px]">
                          <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                            {entry.author || '—'}
                          </span>
                        </TableCell>
                        <TableCell className="px-4 py-[12px] w-[80px]">
                          <span className="font-switzer text-[13px] leading-[18px] text-admin-ink">
                            ₦{Number(entry.price).toLocaleString()}
                          </span>
                        </TableCell>
                        <TableCell className="px-4 py-[12px] w-[107px]">
                          {entry.isVisible ? (
                            <span className="rounded-full bg-admin-success-bg text-admin-success-text px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px]">
                              Visible
                            </span>
                          ) : (
                            <span className="rounded-full bg-admin-panel text-admin-ink px-3 py-[3px] font-switzer text-[11px] font-semibold leading-[15px]">
                              Hidden
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="px-4 py-[12px] w-[65px]">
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
