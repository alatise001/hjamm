import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, HandCoins } from 'lucide-react';

import BooksBlock from '@/components/booksBlock';
import {
  EditorialDivider,
  EditorialMaskReveal,
  EditorialReveal,
  HoverLift,
  StaggerGrid,
  StaggerItem,
} from '@/components/motionPrimitives';
import { Button } from '@/components/ui/button';
import { getPublicBook, getPublicBooks } from '@/lib/data/public/content';
import { routes } from '@/routes';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const book = await getPublicBook(slug);
  return { title: book ? `${book.title} | HJAMM` : 'Book not found | HJAMM' };
}

export default async function BookDetails({ params }) {
  const { slug } = await params;
  const [book, books] = await Promise.all([
    getPublicBook(slug),
    getPublicBooks(),
  ]);
  if (!book) notFound();
  const related = books.filter((entry) => entry.id !== book.id).slice(0, 4);
  const price = `${book.currency} ${Number(book.price).toFixed(2)}`;

  return (
    <div className="pt-[100px] lg:pt-[163px]">
      <section className="flex gap-4 border-b border-[#00000026] px-6 py-4 font-switzer text-[10px] font-medium uppercase md:px-12 lg:text-[14px]">
        <Link href={routes.books} className="flex items-center gap-2 text-[#ADB5BD]">
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          Books
        </Link>
        <span className="text-[#ADB5BD]">/</span>
        <span className="text-[#8B3A3A]">{book.title}</span>
      </section>

      <section className="flex flex-col gap-7 bg-white px-6 py-8 md:px-[36px] md:py-[70px] lg:flex-row lg:justify-between lg:gap-16">
        <EditorialMaskReveal className="relative h-[441px] w-full max-w-[329px] self-center bg-[#F5F1ED]">
          {book.coverImageUrl && (
            <Image
              src={book.coverImageUrl}
              alt={`${book.title} cover`}
              fill
              unoptimized
              className="object-contain"
            />
          )}
        </EditorialMaskReveal>
        <EditorialReveal delay={0.08} className="flex w-full flex-col gap-6 md:justify-between">
          <div className="flex flex-col items-center gap-3 text-center lg:w-[60%] lg:items-start lg:text-left">
            <p className="font-gambetta text-[32px] font-medium tracking-[-0.6px] text-[#2C2C2C] md:text-[60px]">
              {book.title}
            </p>
            <p className="font-gambetta text-[18px] italic tracking-[-0.24px] text-[#6B7280] md:text-[24px]">
              By {book.author}
            </p>
            <p className="font-switzer text-[24px] font-semibold text-[#8B3A3A] md:text-[30px]">
              {price}
            </p>
          </div>
          <div className="flex flex-col gap-8 rounded-[2px] bg-[#F8F5F2] p-10">
            <div className="flex flex-col gap-1 pb-3">
              <p className="font-switzer text-[10px] font-bold uppercase tracking-[2.4px] text-[#9CA3AF]">
                Purchase price
              </p>
              <p className="font-switzer text-[24px] font-semibold text-[#8B3A3A] md:text-[30px]">
                {price}
              </p>
            </div>
            <Button asChild className="w-full rounded-[2px] text-white md:w-fit">
              <a href={book.purchaseUrl} target="_blank" rel="noreferrer">
                <HandCoins aria-hidden="true" />
                Buy from seller
              </a>
            </Button>
          </div>
        </EditorialReveal>
      </section>

      <EditorialReveal className="flex flex-col gap-7 bg-white px-6 py-8 md:items-start md:px-8 md:py-16">
        <div>
          <h2 className="font-gambetta text-2xl text-[#2C2C2C] md:text-[32px]">
            About this Book
          </h2>
          <EditorialDivider origin="left" className="my-3 h-px w-24 bg-[#D4AF37]" />
        </div>
        <p className="max-w-[1100px] whitespace-pre-line font-gambetta text-[12px] text-[#4B5563] md:text-[18px]">
          {book.description || 'More information about this book will be available soon.'}
        </p>
      </EditorialReveal>

      {related.length > 0 && (
        <section className="bg-white px-6 py-8 md:px-11.5">
          <EditorialReveal>
            <h2 className="mb-8 font-gambetta text-2xl text-[#2C2C2C] md:text-[32px]">
              Explore Similar Spiritual Works
            </h2>
          </EditorialReveal>
          <StaggerGrid className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {related.map((entry) => (
              <StaggerItem key={entry.id}>
                <HoverLift>
                  <BooksBlock
                    title={entry.title}
                    author={entry.author}
                    price={`${entry.currency} ${Number(entry.price).toFixed(2)}`}
                    img={entry.coverImageUrl}
                    link={entry.purchaseUrl}
                    route={`/books/${entry.slug}`}
                  />
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </section>
      )}
    </div>
  );
}
