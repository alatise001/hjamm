// Figma-matched bookstore section; renders up to four visible book records.
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

import ReadBlock from '@/components/readBlock';
import {
  EditorialDivider,
  EditorialReveal,
  HoverLift,
  StaggerGrid,
  StaggerItem,
} from '@/components/motionPrimitives';
import { Button } from '@/components/ui/button';
import { routes } from '@/routes';

export default function HomeBooks({ books }) {
  return (
    <section className="bg-[#F5F1ED] px-6 py-16 md:px-12 md:py-24">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-16">
        <EditorialReveal className="flex flex-col items-center gap-4 text-center">
          <h2 className="font-gambetta text-[32px] font-medium tracking-[-0.36px] text-[#2C2C2C] md:text-[36px]">
            Sacred Readings &amp; Spiritual Growth
          </h2>
          <EditorialDivider className="h-px w-24 bg-[#D4AF37]" />
        </EditorialReveal>
        <StaggerGrid className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {books.slice(0, 4).map((book) => (
            <StaggerItem key={book.id}>
              <HoverLift>
                <ReadBlock
                  title={book.title}
                  author={book.author}
                  price={`${book.currency} ${Number(book.price).toFixed(2)}`}
                  img={book.coverImageUrl}
                  link={book.purchaseUrl}
                  route={routes.bookDetails(book.slug)}
                />
              </HoverLift>
            </StaggerItem>
          ))}
        </StaggerGrid>
        <EditorialReveal delay={0.1} className="self-center">
          <Button asChild className="rounded-[10px]">
            <Link href={routes.books}>
              Visit the Bookstore
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </EditorialReveal>
      </div>
    </section>
  );
}
