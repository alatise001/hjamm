'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';

import { submitGalleryPhoto } from '@/lib/publicGalleryActions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Public photo submission form; uploads directly and creates a pending record.
export default function GallerySubmissionForm() {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState('');
  const [publicId, setPublicId] = useState('');
  const [fileName, setFileName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [ok, setOk] = useState(false);

  async function selectFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setOk(false);
    setMessage('');
    setPublicId('');
    if (
      !ALLOWED_TYPES.includes(file.type) ||
      file.size > MAX_FILE_BYTES
    ) {
      setMessage('Choose a JPG, PNG, or WebP image no larger than 5 MB.');
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setFileName(file.name);
    setUploading(true);
    try {
      const signedResponse = await fetch('/api/gallery/sign', {
        method: 'POST',
      });
      const signed = await signedResponse.json();
      if (!signedResponse.ok || !signed.ok) {
        throw new Error(signed.message || 'Unable to prepare photo upload.');
      }
      const uploadData = new FormData();
      uploadData.append('file', file);
      uploadData.append('api_key', signed.apiKey);
      uploadData.append('timestamp', signed.timestamp);
      uploadData.append('signature', signed.signature);
      uploadData.append('folder', signed.folder);
      uploadData.append('allowed_formats', signed.allowedFormats);
      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${signed.cloudName}/image/upload`,
        { method: 'POST', body: uploadData },
      );
      const uploaded = await uploadResponse.json();
      if (!uploadResponse.ok || !uploaded.public_id) {
        throw new Error(uploaded.error?.message || 'Photo upload failed.');
      }
      setPublicId(uploaded.public_id);
    } catch (error) {
      setMessage(error.message || 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setMessage('');
    const formData = new FormData(form);
    formData.set('publicId', publicId);
    const result = await submitGalleryPhoto(null, formData);
    setPending(false);
    if (!result.ok) {
      setMessage(result.message || 'Unable to submit your photo.');
      return;
    }
    setOk(true);
    setMessage(result.message);
    form.reset();
    setPublicId('');
    setFileName('');
    if (preview) URL.revokeObjectURL(preview);
    setPreview('');
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto mt-4 grid w-full max-w-[760px] gap-3 rounded-[10px] bg-white p-5 text-left shadow-sm md:grid-cols-2"
    >
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex min-h-[164px] flex-col items-center justify-center gap-2 rounded-[7px] border border-[#E8E3DD] bg-[#F5F1ED] p-3 text-center md:row-span-2"
      >
        {preview ? (
          <div className="relative h-[136px] w-full overflow-hidden rounded-[6px]">
            <Image
              src={preview}
              alt="Photo preview"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        ) : (
          <Upload aria-hidden="true" className="size-5 text-[#8B3A3A]" />
        )}
        <span className="font-switzer text-[12px] font-semibold text-[#8B3A3A]">
          {uploading ? 'Uploading…' : fileName || 'Choose photo'}
        </span>
        <span className="font-switzer text-[10px] text-[#6B7280]">
          JPG, PNG or WebP · up to 5 MB
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={selectFile}
      />
      <Input
        name="name"
        placeholder="Your name (optional)"
        maxLength={120}
        className="h-[39px] border-[#E8E3DD] font-switzer text-[13px]"
      />
      <Input
        name="email"
        type="email"
        placeholder="Email (optional)"
        maxLength={254}
        className="h-[39px] border-[#E8E3DD] font-switzer text-[13px]"
      />
      <Textarea
        name="caption"
        placeholder="Suggested caption"
        maxLength={500}
        className="min-h-[76px] border-[#E8E3DD] font-switzer text-[13px] md:col-span-2"
      />
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <Button
        type="submit"
        disabled={!publicId || uploading || pending}
        className="md:col-span-2"
      >
        {pending ? 'Submitting…' : 'Submit for review'}
      </Button>
      {message && (
        <p
          role={ok ? 'status' : 'alert'}
          className={`font-switzer text-[12px] md:col-span-2 ${
            ok ? 'text-[#225943]' : 'text-[#8F2825]'
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}
