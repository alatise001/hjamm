'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

// Direct Cloudinary uploader; kind controls the verified server-side folder.
export default function ContentImageUpload({
  kind,
  initialUrl,
  name = 'imagePublicId',
  removeName = '',
  label = 'Choose image',
  previewClassName = 'size-[112px]',
  buttonVariant = 'outline',
  showHint = true,
  allowRemove = false,
}) {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(initialUrl || '');
  const [publicId, setPublicId] = useState('');
  const [removed, setRemoved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  function handleRemove() {
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    setPreview('');
    setPublicId('');
    setRemoved(true);
    setMessage('');
    if (inputRef.current) inputRef.current.value = '';
  }

  async function handleChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage('');
    setPublicId('');
    setRemoved(false);
    if (!ALLOWED_TYPES.includes(file.type) || file.size > MAX_BYTES) {
      setMessage('Choose a JPG, PNG, or WebP image no larger than 5 MB.');
      return;
    }
    if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const signatureResponse = await fetch(
        '/api/admin/content/image-sign',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ kind }),
        },
      );
      const signed = await signatureResponse.json();
      if (!signatureResponse.ok || !signed.ok) {
        throw new Error(signed.message || 'Unable to prepare image upload.');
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
      const uploaded = await uploadResponse.json();
      if (!uploadResponse.ok || !uploaded.public_id) {
        throw new Error(uploaded.error?.message || 'Image upload failed.');
      }
      setPublicId(uploaded.public_id);
    } catch (error) {
      setMessage(error.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      {preview && (
        <div className={`relative mx-auto overflow-hidden rounded-[6px] bg-admin-panel ${previewClassName}`}>
          <Image
            src={preview}
            alt="Image preview"
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      )}
      <input type="hidden" name={name} value={publicId} />
      {removeName && (
        <input type="hidden" name={removeName} value={removed ? '1' : ''} />
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={handleChange}
      />
      {showHint && (
        <p className="mt-2 text-center font-switzer text-[10px] text-admin-muted">
          JPG, PNG or WebP · up to 5 MB
        </p>
      )}
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className={`mt-3 w-full font-switzer text-[12px] font-semibold text-admin-red ${
          buttonVariant === 'link'
            ? 'hover:underline'
            : 'rounded-[7px] border border-admin-border bg-white px-3 py-2'
        }`}
      >
        {uploading ? 'Uploading…' : label}
      </button>
      {allowRemove && preview && (
        <button
          type="button"
          onClick={handleRemove}
          disabled={uploading}
          className="mt-2 w-full font-switzer text-[12px] font-semibold text-admin-muted hover:text-admin-red"
        >
          Remove photo
        </button>
      )}
      {message && (
        <p className="mt-2 font-switzer text-[11px] text-admin-error-text">
          {message}
        </p>
      )}
    </div>
  );
}
