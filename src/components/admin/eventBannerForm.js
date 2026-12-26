'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import { ArrowLeft, ImageIcon, Upload } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { updateEventBanner } from '@/lib/adminBannerActions';

const initialState = { ok: false, message: '' };
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function EventBannerForm({ event }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    updateEventBanner,
    initialState,
  );
  const [publicId, setPublicId] = useState('');
  const [fileName, setFileName] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  useEffect(() => {
    if (state?.ok) router.push(`/admin/events/${event.id}`);
  }, [event.id, router, state?.ok]);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  async function handleFileChange(changeEvent) {
    const file = changeEvent.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setPublicId('');
    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setUploadError('Choose an image no larger than 5 MB.');
      return;
    }

    const nextPreviewUrl = URL.createObjectURL(file);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFileName(file.name);
    setPreviewUrl(nextPreviewUrl);
    setUploading(true);

    try {
      const signedResponse = await fetch(
        `/api/admin/events/${event.id}/banner-sign`,
        { method: 'POST' },
      );
      const signed = await signedResponse.json();
      if (!signedResponse.ok || !signed.ok) {
        throw new Error(signed.message || 'Signature request failed.');
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', signed.apiKey);
      formData.append('timestamp', signed.timestamp);
      formData.append('signature', signed.signature);
      formData.append('folder', signed.folder);
      formData.append('allowed_formats', signed.allowedFormats);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
        { method: 'POST', body: formData },
      );
      const result = await uploadResponse.json();
      if (!uploadResponse.ok || !result.public_id) {
        throw new Error(result.error?.message || 'Image upload failed.');
      }
      setPublicId(result.public_id);
    } catch (error) {
      setUploadError(error.message || 'Image upload failed.');
      setPublicId('');
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={formAction} className="mt-[19px]">
      <input type="hidden" name="eventId" value={event.id} />
      <input type="hidden" name="publicId" value={publicId} />

      <div className="grid gap-[13px] xl:grid-cols-[minmax(0,713px)_292px]">
        <section className="rounded-[9px] border border-[#E8E3DD] bg-white px-[17px] py-[15px]">
          <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-[#2C2C2C]">
            Upload a new banner
          </h2>
          <p className="mt-1 font-switzer text-[12px] leading-[17px] text-[#4B5563]">
            Use a landscape JPG, PNG, or WebP image up to 5 MB.
          </p>

          <label
            htmlFor="banner"
            className="mt-3 flex min-h-[148px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[7px] border border-[#E8E3DD] bg-[#F5F1ED] px-3 py-3 text-center"
          >
            {previewUrl ? (
              <div className="relative h-[152px] w-full overflow-hidden rounded-[6px]">
                <Image
                  src={previewUrl}
                  alt="New banner preview"
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            ) : (
              <>
                <Upload aria-hidden="true" className="size-5 text-[#8B3A3A]" />
                <span className="font-switzer text-[11px] text-[#4B5563]">
                  The image is uploaded after selection.
                </span>
              </>
            )}
            <span className="rounded-[7px] border border-[#E8E3DD] bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold text-[#8B3A3A]">
              {uploading ? 'Uploading…' : fileName || 'Choose image'}
            </span>
          </label>
          <input
            id="banner"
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
          {event.bannerImageUrl ? (
            <div className="relative mt-3 h-[152px] overflow-hidden rounded-[6px]">
              <Image
                src={event.bannerImageUrl}
                alt={`${event.title} current banner`}
                fill
                unoptimized
                className="object-cover"
                sizes="292px"
              />
            </div>
          ) : (
            <div className="mt-3 flex h-[152px] items-center justify-center rounded-[6px] bg-[#F5F1ED]">
              <ImageIcon aria-hidden="true" className="size-6 text-[#8B3A3A]" />
              <span className="sr-only">No current banner</span>
            </div>
          )}
        </section>
      </div>

      {(uploadError || state?.message) && (
        <p
          role="alert"
          className="mt-4 rounded-[7px] border border-red-200 bg-red-50 px-3 py-2 font-switzer text-[12px] text-red-700"
        >
          {uploadError || state.message}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button asChild variant="admin-outline" size="sm">
          <Link href={`/admin/events/${event.id}`}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Cancel
          </Link>
        </Button>
        <div className="flex-1" />
        <Button
          type="submit"
          variant="admin"
          size="sm"
          disabled={pending || uploading || !publicId}
        >
          {pending
            ? 'Saving…'
            : uploading
              ? 'Uploading…'
              : !publicId
                ? 'Upload first'
                : 'Save banner'}
        </Button>
      </div>
    </form>
  );
}
