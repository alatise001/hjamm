import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';

export default function ReadBlock({ title, author, price, img, link, route }) {
  return (
    <article className="flex h-full flex-col rounded-[10px] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <Link
        href={route || link}
        className="relative block h-[294px] overflow-hidden rounded-[7px] bg-[#E8E3DD]"
      >
        <Image
          src={img}
          alt={`${title} cover`}
          fill
          unoptimized
          className="object-cover"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        />
        <span className="absolute right-3 top-3 rounded-[10px] bg-[#8B3A3A] p-2.5 text-white">
          <ShoppingBag aria-hidden="true" className="size-4" />
        </span>
      </Link>
      <div className="flex flex-1 flex-col pt-5">
        <h3 className="line-clamp-2 font-gambetta text-[18px] font-medium leading-7 tracking-[-0.18px] text-[#2C2C2C]">
          {title}
        </h3>
        <p className="mt-1 font-switzer text-[12px] uppercase tracking-[1.2px] text-[#D4AF37]">
          {author}
        </p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-3">
          <p className="font-switzer text-[16px] font-semibold text-[#2C2C2C]">
            {price}
          </p>
          <Link
            href={route || link}
            className="border-b-2 border-[#8B3A3A33] pb-1 font-switzer text-[10px] font-semibold uppercase tracking-[1.2px] text-[#8B3A3A]"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
