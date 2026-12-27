'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { ArrowLeft, Upload } from 'lucide-react';

import { saveUploadedGalleryPhotos } from '@/lib/adminGalleryActions';
import { routes } from '@/routes';
import SectionCard from '@/components/admin/sectionCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Bulk uploader; files are sent directly to Cloudinary before metadata is saved.
export default function BulkUploadGalleryPage({
  collections,
  initialCollection,
}) {
  const router = useRouter();
  const inputRef = useRef(null);
  const [collectionId, setCollectionId] = useState(
    collections.some((collection) => collection.id === initialCollection)
      ? initialCollection
      : '',
  );
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  function addFiles(selected) {
    setError('');
    const accepted = Array.from(selected).filter((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) return false;
      if (file.size > MAX_FILE_BYTES) return false;
      return true;
    });
    if (accepted.length !== selected.length) {
      setError('Only JPG, PNG, or WebP images up to 5 MB are supported.');
    }
    setFiles((current) => [
      ...current,
      ...accepted.slice(0, Math.max(0, 20 - current.length)).map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        caption: '',
      })),
    ]);
  }

  function removeFile(index) {
    setFiles((current) => {
      const removed = current[index];
      if (removed?.preview) URL.revokeObjectURL(removed.preview);
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  }

  async function uploadFiles() {
    if (!collectionId || files.length === 0) return;
    setUploading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/gallery/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collectionId }),
      });
      const signed = await response.json();
      if (!response.ok || !signed.ok) {
        throw new Error(signed.message || 'Unable to prepare uploads.');
      }
      const uploads = [];
      for (const item of files) {
        const uploadData = new FormData();
        uploadData.append('file', item.file);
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
        uploads.push({
          publicId: uploaded.public_id,
          caption: item.caption,
        });
      }
      const formData = new FormData();
      formData.set('collectionId', collectionId);
      formData.set('uploads', JSON.stringify(uploads));
      const result = await saveUploadedGalleryPhotos(null, formData);
      if (!result.ok) throw new Error(result.message || 'Unable to save photos.');
      router.push(routes.adminManageGalleryCollection(collectionId));
      router.refresh();
    } catch (uploadError) {
      setError(uploadError.message || 'Unable to upload photos.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminGallery}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Gallery
        </Link>
        <section className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              Bulk upload photos
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Add several photos at once and write captions before saving.
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="admin-outline" size="sm">
              <Link href={routes.adminGallery}>Cancel</Link>
            </Button>
            <Button
              type="button"
              variant="admin"
              size="sm"
              disabled={!collectionId || files.length === 0 || uploading}
              onClick={uploadFiles}
            >
              {uploading ? 'Uploading…' : 'Upload photos'}
            </Button>
          </div>
        </section>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-[7px] border border-admin-error-border bg-admin-error-bg px-3 py-2 font-switzer text-[12px] text-admin-error-text"
          >
            {error}
          </p>
        )}

        <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-[13px]">
            <SectionCard className="p-[15px_17px]">
              <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                Files
              </h2>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="mt-3 flex min-h-[148px] w-full flex-col items-center justify-center gap-3 rounded-[7px] border border-admin-border bg-admin-panel p-4 text-center"
              >
                <Upload aria-hidden="true" className="size-5 text-admin-red" />
                <span className="font-switzer text-[13px] font-semibold text-admin-ink">
                  Drag and drop photos here
                </span>
                <span className="font-switzer text-[12px] text-admin-muted">
                  JPG, PNG, or WebP · up to 5 MB each · maximum 20
                </span>
                <span className="rounded-[7px] border border-admin-border bg-white px-3 py-2 font-switzer text-[12px] font-semibold text-admin-red">
                  Choose files
                </span>
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={(event) => addFiles(event.target.files || [])}
              />
            </SectionCard>

            {files.length > 0 && (
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                  Ready to upload
                </h2>
                <div className="mt-3 flex flex-col gap-3">
                  {files.map((item, index) => (
                    <div
                      key={`${item.file.name}-${index}`}
                      className="grid gap-3 rounded-[7px] border border-admin-border p-3 sm:grid-cols-[84px_minmax(0,1fr)_auto] sm:items-center"
                    >
                      <div className="relative h-[68px] overflow-hidden rounded-[6px]">
                        <Image
                          src={item.preview}
                          alt=""
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-switzer text-[13px] font-semibold text-admin-ink">
                          {item.file.name}
                        </p>
                        <Input
                          value={item.caption}
                          onChange={(event) =>
                            setFiles((current) =>
                              current.map((entry, entryIndex) =>
                                entryIndex === index
                                  ? { ...entry, caption: event.target.value }
                                  : entry,
                              ),
                            )
                          }
                          placeholder="Caption"
                          className="mt-2 h-[38px] border-admin-border font-switzer text-[13px]"
                          maxLength={500}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="font-switzer text-[12px] font-semibold text-admin-red hover:underline"
                      >
                        Remove file
                      </button>
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
          </div>
          <aside className="w-full shrink-0 lg:w-[292px]">
            <SectionCard className="p-[15px_17px]">
              <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                Destination
              </h2>
              <label className="mt-3 flex flex-col gap-1.5">
                <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                  Collection *
                </span>
                <Select value={collectionId} onValueChange={setCollectionId}>
                  <SelectTrigger className="h-[39px] border-admin-border bg-white font-switzer text-[13px]">
                    <SelectValue placeholder="Select collection" />
                  </SelectTrigger>
                  <SelectContent>
                    {collections.map((collection) => (
                      <SelectItem key={collection.id} value={collection.id}>
                        {collection.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
              <p className="mt-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
                Staff uploads are approved and follow the collection&apos;s
                publication state.
              </p>
            </SectionCard>
          </aside>
        </section>
      </div>
    </main>
  );
}
