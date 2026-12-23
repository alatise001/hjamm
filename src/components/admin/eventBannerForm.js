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
  const [rawState, formAction, pending] = useActionState(updateEventBanner, initialState);
  const state = rawState ?? initialState;
  const [publicId, setPublicId] = useState('');
  const [secureUrl, setSecureUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');

  async function handleFileChange(changeEvent) {
    const file = changeEvent.target.files?.[0];
    if (!file) return;
    setFileName(file.name ?? '');
    setPreviewUrl(URL.createObjectURL(file));

    try {
      const signed = await fetch(`/api/admin/events/${event.id}/banner-sign`, {
        method: 'POST',
      });
      if (!signed.ok) throw new Error('Signature request failed.');
      const signature = await signed.json();

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signature.apiKey);
      formData.append('timestamp', signature.timestamp);
      formData.append('signature', signature.signature);
      formData.append('folder', signature.folder);
      formData.append('resource_type', signature.resourceType);

      const upload = await fetch(
        `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
        { method: 'POST', body: formData }
      );
      if (!upload.ok) throw new Error('Upload failed.');
      const result = await upload.json();
      if (!result.public_id || !result.secure_url) throw new Error('Upload returned no asset.');

      setPublicId(result.public_id);
      setSecureUrl(result.secure_url);
    } catch (error) {
      console.error('Banner upload failed', error);
      setFileName('');
      setPreviewUrl('');
    }
  }

  return (
    <form action={formAction} className="mt-[19px]">
      <input type="hidden" name="eventId" value={event.id} />
      <input type="hidden" name="publicId" value={publicId} />
      <input type="hidden" name="secureUrl" value={secureUrl} />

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
            onChange={handleFileChange}
          />
          {publicId && (
            <p className="mt-2 font-switzer text-[12px] text-[#225943]">
              Ready to save: {publicId.split('/').pop()}
            </p>
          )}
        </section>

        <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
          <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
            Current banner
          </h2>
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
          disabled={pending || !publicId}
          className="h-10 rounded-[7px] px-[13px] text-[13px] font-semibold normal-case"
        >
          {pending ? 'Saving…' : !publicId ? 'Upload first' : 'Save banner'}
        </Button>
      </div>
    </form>
  );
}
