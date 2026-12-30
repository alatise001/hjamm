'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

// Detailed collection lightbox carousel with captions and thumbnail filmstrip.
// Props: isOpen, onClose, title, year, description, images ([{ id, imageUrl, caption }]).
export default function GalleryCarouselModal({
  isOpen,
  onClose,
  title,
  year,
  description,
  images = [],
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(null);
  const thumbRefs = useRef([]);

  const count = images.length;
  const safeIndex = count > 0 ? Math.min(activeIndex, count - 1) : 0;
  const current = images[safeIndex];

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    if (!isOpen) return undefined;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowLeft') goPrev();
      else if (event.key === 'ArrowRight') goNext();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, goPrev, goNext]);

  useEffect(() => {
    if (!isOpen) return;
    const thumb = thumbRefs.current[safeIndex];
    if (thumb) {
      thumb.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [isOpen, safeIndex]);

  if (!isOpen || !current) return null;

  function handleTouchStart(event) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 40) return;
    if (delta > 0) goPrev();
    else goNext();
  }

  const displayTitle = year ? `${year} - ${title}` : title;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={displayTitle}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-2 backdrop-blur-sm sm:p-4"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="flex h-[94vh] w-full max-w-[1400px] flex-col overflow-hidden rounded-[12px] border border-[#D4AF37]/30 bg-[#F5F1ED] shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#0000001A] bg-white px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <p className="font-switzer text-[10px] font-bold uppercase tracking-[1.6px] text-[#D4AF37] sm:text-[11px]">
              {year ? `${year} · ` : ''}
              {count} {count === 1 ? 'Photo' : 'Photos'}
            </p>
            <h2 className="truncate font-gambetta text-xl font-medium text-[#2C2C2C] sm:text-2xl">
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 line-clamp-2 font-switzer text-xs text-[#4A5565] sm:text-sm">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close collection"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#0000001A] bg-[#F5F1ED] text-[#2C2C2C] transition-colors hover:bg-[#8B3A3A] hover:text-white"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </header>

        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#1C1917]"
        >
          <Image
            src={current.imageUrl}
            alt={current.caption || `${title} photo ${safeIndex + 1}`}
            fill
            unoptimized
            className="object-contain p-1 sm:p-2"
            sizes="(max-width: 1400px) 96vw, 1400px"
          />

          <div className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/65 px-3 py-1 font-switzer text-xs font-medium text-white">
            {safeIndex + 1} / {count}
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white transition-colors hover:border-[#D4AF37] hover:bg-[#8B3A3A] sm:left-4 sm:size-12"
              >
                <ChevronLeft aria-hidden="true" className="size-6" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white transition-colors hover:border-[#D4AF37] hover:bg-[#8B3A3A] sm:right-4 sm:size-12"
              >
                <ChevronRight aria-hidden="true" className="size-6" />
              </button>
            </>
          )}
        </div>

        <div className="border-t border-[#0000001A] bg-white px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
            <p
              className={
                current.caption
                  ? 'font-gambetta text-base leading-snug text-[#2C2C2C] sm:text-lg'
                  : 'font-switzer text-xs italic text-[#4A5565] sm:text-sm'
              }
            >
              {current.caption || 'No caption provided for this photo.'}
            </p>
            <span className="shrink-0 font-switzer text-[11px] font-semibold uppercase tracking-[1.2px] text-[#8B3A3A]">
              Photo {safeIndex + 1} of {count}
            </span>
          </div>
        </div>

        {count > 1 && (
          <div className="flex gap-2.5 overflow-x-auto border-t border-[#0000001A] bg-[#F5F1ED] px-4 py-3 sm:px-6">
            {images.map((image, index) => {
              const isActive = index === safeIndex;
              return (
                <button
                  key={image.id}
                  ref={(el) => {
                    thumbRefs.current[index] = el;
                  }}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`View photo ${index + 1}${image.caption ? `: ${image.caption}` : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`relative size-14 shrink-0 overflow-hidden rounded-[6px] bg-white transition-all sm:size-16 ${
                    isActive
                      ? 'opacity-100 ring-2 ring-[#8B3A3A] ring-offset-2 ring-offset-[#F5F1ED]'
                      : 'opacity-60 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={image.imageUrl}
                    alt={image.caption || `Thumbnail ${index + 1}`}
                    fill
                    unoptimized
                    className="object-cover"
                    sizes="64px"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
