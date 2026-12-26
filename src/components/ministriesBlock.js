import Image from 'next/image';
import Link from 'next/link';

import { routes } from '@/routes';

export default function MinistriesBlock({ name, description, img, slug, route }) {
  const href = slug ? routes.ministryDetails(slug) : route;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[10px] border border-black/10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
      <div className="relative h-[212px] overflow-hidden rounded-t-[10px] bg-[#F5F1ED]">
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
        <h3 className="font-gambetta text-[24px] font-medium leading-8 text-[#2C2C2C]">
          {name}
        </h3>
        <p className="line-clamp-3 font-switzer text-[14px] leading-6 text-[#6B7280]">
          {description}
        </p>
        <Link
          href={href}
          className="mt-auto w-fit border-b border-[#8B3A3A33] pb-1 font-switzer text-[11px] font-bold uppercase tracking-[1.65px] text-[#8B3A3A]"
        >
          Learn More
        </Link>
      </div>
    </article>
  );
}
