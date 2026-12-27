 'use client';

import Image from 'next/image';
import React from 'react';
import { ArrowRight } from 'lucide-react'
import Modal from '@/components/modal';

export default function GalleryBlock({ year, title, coverImg, images }) {
    const [open, setOpen] = React.useState(false);
    return (
        <>
        <div className=" h-fit rounded-[10px] p-[14px]  bg-white  border border-[#0000001A] shadow" >
            <div className=" relative  outline-1 bg-[url('/heroBg.jpg')] rounded-[10px] bg-cover bg-center h-[204px]" style={coverImg ? { backgroundImage: `url(${coverImg})` } : undefined}>
                <div className='absolute shadow top-4 right-3.25 bg-[#D4AF37E5] px-3 py-1 w-fit flex items-center justify-center'>
                    <p className='uppercase text-white text-[8px] lg:text-[10px] font-bold font-switzer tracking-[.8px]'>{images.length} Photos</p>
                </div>
            </div>

            <div className="py-4 flex flex-col gap-4 rounded-b-[10px] bg-white">
                <h2 className="text-[#2C2C2C] text-base lg:text-xl font-semibold font-gambetta leading-8 tracking-[-0.24px]">
                    {year ? `${year} - ` : ''}{title}
                </h2>

                <button type="button" onClick={() => setOpen(true)} className='flex items-center text-[10px] lg:text-[12px] font-bold font-switzer leading-3.5 tracking-[2px] text-[#D4AF37] uppercase'>VIEW COLLECTION <ArrowRight className=" inline-block h-3 w-3 ml-1" /></button>


            </div>
        </div>
        <Modal isOpen={open} onClose={() => setOpen(false)} maxWidth="w-[min(1000px,90vw)]">
          <div className="bg-white p-5">
            <h2 className="mb-4 font-gambetta text-2xl text-[#2C2C2C]">{title}</h2>
            <div className="grid max-h-[70vh] gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image) => (
                <div key={image.id} className="relative aspect-square overflow-hidden rounded-[8px] bg-[#F5F1ED]">
                  <Image src={image.imageUrl} alt={image.caption || title} fill unoptimized className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        </Modal>
        </>
    )
}
