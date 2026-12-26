'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ImageIcon, Upload } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  removeMinistryImage,
  updateMinistryImage,
} from '@/lib/adminMinistryImageActions';

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Ministry banner uploader; ministry must already be saved.
export default function MinistryImageField({ ministry }) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [publicId, setPublicId] = useState('');
  const [fileName, setFileName] = useState('');

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  if (!ministry) return null;

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setPublicId('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('Choose an image no larger than 5 MB.');
      return;
    }

    const nextPreviewUrl = URL.createObjectURL(file);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(nextPreviewUrl);
    setFileName(file.name);
    setUploading(true);

    try {
      const response = await fetch(
        `/api/admin/ministries/${ministry.id}/image-sign`,
        { method: 'POST' },
      );
      const signed = await response.json();
      if (!response.ok || !signed.ok) {
        throw new Error(signed.message || 'Unable to prepare image upload.');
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
        throw new Error(uploaded.error?.message || 'Image upload failed.');
      }
      setPublicId(uploaded.public_id);
    } catch (uploadError) {
      setError(uploadError.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function saveImage() {
    setSaving(true);
    setError('');
    const data = new FormData();
    data.set('ministryId', ministry.id);
    data.set('publicId', publicId);
    const result = await updateMinistryImage(null, data);
    setSaving(false);
    if (!result.ok) {
      setError(result.message || 'Unable to save the ministry image.');
      return;
    }
    router.refresh();
  }

  async function removeImage() {
    setSaving(true);
    setError('');
    const data = new FormData();
    data.set('ministryId', ministry.id);
    const result = await removeMinistryImage(null, data);
    setSaving(false);
    if (!result.ok) {
      setError(result.message || 'Unable to remove the ministry image.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setPublicId('');
    setFileName('');
    router.refresh();
  }

  return (
    <div>
      {previewUrl || ministry.imageUrl ? (
        <div className="relative mt-3 h-[152px] overflow-hidden rounded-[6px] border border-admin-border">
          <Image
            src={previewUrl || ministry.imageUrl}
            alt={`${ministry.name} banner preview`}
            fill
            unoptimized
            className="object-cover"
            sizes="292px"
          />
        </div>
      ) : (
        <div className="mt-3 flex h-[112px] items-center justify-center rounded-[6px] bg-admin-panel">
          <ImageIcon aria-hidden="true" className="size-6 text-admin-red" />
        </div>
      )}

      <label
        htmlFor="ministry-banner"
        className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold text-admin-red"
      >
        <Upload aria-hidden="true" className="size-4" />
        {uploading ? 'Uploading…' : fileName || 'Choose banner image'}
      </label>
      <input
        id="ministry-banner"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={handleFileChange}
      />
      <p className="mt-2 font-switzer text-[11px] leading-[16px] text-admin-muted">
        JPG, PNG or WebP · up to 5 MB
      </p>

      {error && (
        <p
          role="alert"
          className="mt-2 font-switzer text-[12px] leading-[17px] text-admin-error-text"
        >
          {error}
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          type="button"
          variant="admin"
          size="sm"
          disabled={!publicId || uploading || saving}
          onClick={saveImage}
        >
          {saving ? 'Saving…' : publicId ? 'Save image' : 'Upload first'}
        </Button>
        {ministry.imageUrl && !publicId && (
          <Button
            type="button"
            variant="admin-outline"
            size="sm"
            disabled={saving}
            onClick={removeImage}
          >
            Remove image
          </Button>
        )}
      </div>
    </div>
  );
}
