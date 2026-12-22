'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { ArrowLeft, Upload } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { updateEventBanner } from '@/lib/adminBannerActions';

const initialState = {
  ok: false,
  message: '',
};

export default function EventBannerForm({ event }) {
  const [state, formAction, pending] = useActionState(
    updateEventBanner,
    initialState,
  );
  const [previewUrl, setPreviewUrl] = useState('');
  const [fileName, setFileName] = useState('');

  function handleFileChange(selectedFile) {
    setFileName(selectedFile?.name ?? '');
    setPreviewUrl((currentUrl) => {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      return selectedFile ? URL.createObjectURL(selectedFile) : '';
    });
  }

  return (
    <form action={formAction} className="mt-[19px]">
      <input type="hidden" name="eventId" value={event.id} />

      <div className="grid gap-[13px] xl:grid-cols-[minmax(0,713px)_292px]">
        <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
          <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
            Upload a new banner
          </h2>
          <p className="mt-1 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
            Use a landscape image. Uploaded images are resized automatically.
          </p>

          <label
            htmlFor="banner"
            className="mt-3 flex min-h-[148px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[7px] border border-[#E8E3DD] bg-[#F5F1ED] px-3 py-3 text-center"
          >
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="New banner preview"
                className="h-[152px] w-full rounded-[6px] object-cover"
              />
            ) : (
              <>
                <Upload aria-hidden="true" className="size-5 text-[#8B3A3A]" />
                <span className="font-switzer text-[11px] text-[#4B5563]">
                  JPG, PNG or WebP · up to 5 MB
                </span>
              </>
            )}
            <span className="rounded-[7px] border border-[#E8E3DD] bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold text-[#8B3A3A]">
              {fileName || 'Choose image'}
            </span>
          </label>
          <input
            id="banner"
            name="banner"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(changeEvent) =>
              handleFileChange(changeEvent.target.files?.[0])
            }
          />
        </section>

        <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
          <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
            Current banner
          </h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={event.bannerImageUrl}
            alt={`${event.title} current banner`}
            className="mt-3 h-[152px] w-full rounded-[6px] object-cover"
          />
        </section>
      </div>

      {state.message && (
        <p
          role="alert"
          className="mt-4 rounded-[7px] border border-red-200 bg-red-50 px-3 py-2 font-switzer text-[12px] text-red-700"
        >
          {state.message}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link
          href={`/admin/events/${event.id}`}
          className="inline-flex h-10 items-center gap-2 rounded-[7px] border border-[#E8E3DD] bg-white px-[13px] font-switzer text-[13px] font-semibold text-[#8B3A3A]"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Cancel
        </Link>
        <div className="flex-1" />
        <Button
          type="submit"
          disabled={pending}
          className="h-10 rounded-[7px] px-[13px] text-[13px] font-semibold normal-case"
        >
          {pending ? 'Saving…' : 'Save banner'}
        </Button>
      </div>
    </form>
  );
}
