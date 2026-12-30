'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import GalleryCarouselModal from '@/components/galleryCarouselModal';

export default function GalleryBlock({
  year,
  title,
  description,
  coverImg,
  images,
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <div className="h-fit rounded-[10px] border border-[#0000001A] bg-white p-[14px] shadow">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Open ${title} collection`}
          className="relative block h-[204px] w-full rounded-[10px] bg-[url('/heroBg.jpg')] bg-cover bg-center text-left outline-1"
          style={coverImg ? { backgroundImage: `url(${coverImg})` } : undefined}
        >
          <div className="absolute right-3.25 top-4 flex w-fit items-center justify-center bg-[#D4AF37E5] px-3 py-1 shadow">
            <p className="font-switzer text-[8px] font-bold uppercase tracking-[.8px] text-white lg:text-[10px]">
              {images.length} {images.length === 1 ? 'Photo' : 'Photos'}
            </p>
          </div>
        </button>

        <div className="flex flex-col gap-4 rounded-b-[10px] bg-white py-4">
          <h2 className="font-gambetta text-base font-semibold leading-8 tracking-[-0.24px] text-[#2C2C2C] lg:text-xl">
            {year ? `${year} - ` : ''}
            {title}
          </h2>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex items-center font-switzer text-[10px] font-bold uppercase leading-3.5 tracking-[2px] text-[#D4AF37] lg:text-[12px]"
          >
            VIEW COLLECTION{' '}
            <ArrowRight aria-hidden="true" className="ml-1 inline-block h-3 w-3" />
          </button>
        </div>
      </div>

      {open && (
        <GalleryCarouselModal
          isOpen={open}
          onClose={() => setOpen(false)}
          title={title}
          year={year}
          description={description}
          images={images}
        />
      )}
    </>
  );
}
