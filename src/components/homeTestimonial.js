// Figma-matched testimonial section; accepts one approved public testimonial.
import Image from 'next/image';

export default function HomeTestimonial({ testimonial }) {
  if (!testimonial) return null;

  return (
    <section className="bg-white px-6 py-16 md:px-12 md:py-24">
      <div className="mx-auto flex max-w-[800px] flex-col items-center gap-9 text-center">
        <Image
          src="/figma-home/testimonial-quote.svg"
          alt=""
          width={60}
          height={60}
        />
        <blockquote className="font-switzer text-[22px] font-light italic leading-9 text-[#2C2C2C] md:text-[30px]">
          &ldquo;{testimonial.quote}&rdquo;
        </blockquote>
        <div>
          <p className="font-switzer text-[18px] font-bold text-[#2C2C2C]">
            {testimonial.authorName}
          </p>
          {testimonial.authorRole && (
            <p className="mt-1 font-switzer text-[12px] uppercase tracking-[1px] text-[#8B3A3A]">
              {testimonial.authorRole}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
