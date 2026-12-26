import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NewsBlock({ type, name, description, img, route }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[10px] border border-black/10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="relative h-[204px] overflow-hidden bg-[#F5F1ED]">
        <Image
          src={img}
          alt=""
          fill
          unoptimized
          className="object-cover"
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="font-switzer text-[10px] font-bold uppercase tracking-[2px] text-[#D4AF37]">
          {type}
        </p>
        <h3 className="font-gambetta text-[20px] font-medium leading-7 tracking-[-0.24px] text-[#2C2C2C]">
          {name}
        </h3>
        <p className="line-clamp-3 font-switzer text-[14px] leading-6 text-[#6B7280]">
          {description}
        </p>
        <Link
          href={route}
          className="mt-auto flex w-fit items-center gap-2 font-switzer text-[11px] font-bold uppercase tracking-[1.65px] text-[#8B3A3A]"
        >
          See more
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      </div>
    </article>
  );
}
