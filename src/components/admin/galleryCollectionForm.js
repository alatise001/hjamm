'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft, Upload } from 'lucide-react';

import {
  createGalleryCollection,
  saveGalleryCollection,
} from '@/lib/adminGalleryActions';
import { routes } from '@/routes';
import PhotoCard from '@/components/admin/photoCard';
import SectionCard from '@/components/admin/sectionCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const fieldClass =
  'h-[39px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] text-admin-ink shadow-none';

// Shared gallery collection editor; accepts an optional persisted collection and its photos.
export default function GalleryCollectionForm({ collection }) {
  const router = useRouter();
  const isEdit = Boolean(collection);
  const [status, setStatus] = useState(
    collection?.isPublished ? 'PUBLISHED' : 'DRAFT',
  );
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setErrors({});
    setMessage('');
    const formData = new FormData(event.currentTarget);
    formData.set('status', status);
    if (collection) formData.set('collectionId', collection.id);
    const result = collection
      ? await saveGalleryCollection(null, formData)
      : await createGalleryCollection(null, formData);
    setPending(false);
    if (!result.ok) {
      setErrors(result.fieldErrors || {});
      setMessage(result.message || 'Unable to save this collection.');
      return;
    }
    router.push(
      collection
        ? routes.adminManageGalleryCollection(collection.id)
        : routes.adminManageGalleryCollection(result.collectionId),
    );
    router.refresh();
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

        <form onSubmit={handleSubmit}>
          <section className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
                {isEdit ? collection.title : 'New collection'}
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                {isEdit
                  ? 'Manage the collection details, captions, photo order, and visibility.'
                  : 'Group related photos under one public gallery entry.'}
              </p>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="admin-outline" size="sm">
                <Link href={routes.adminGallery}>Cancel</Link>
              </Button>
              {isEdit && (
                <Button asChild variant="admin-outline" size="sm">
                  <Link
                    href={`${routes.adminBulkUploadGallery}?collection=${collection.id}`}
                  >
                    <Upload aria-hidden="true" className="size-4" />
                    Bulk upload
                  </Link>
                </Button>
              )}
              <Button
                type="submit"
                variant="admin"
                size="sm"
                disabled={pending}
              >
                {pending
                  ? 'Saving…'
                  : isEdit
                    ? 'Save changes'
                    : 'Create collection'}
              </Button>
            </div>
          </section>

          {message && (
            <section
              role="alert"
              className="mt-[19px] rounded-[7px] border border-admin-error-border bg-admin-error-bg px-[13px] py-[11px] font-switzer text-[13px] font-semibold text-admin-error-text"
            >
              {message}
            </section>
          )}

          <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-[13px]">
              {isEdit && (
                <SectionCard className="p-[15px_17px]">
                  <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                    Photos
                  </h2>
                  <p className="mt-1 font-switzer text-[12px] text-admin-muted">
                    {collection.photos.length} photo
                    {collection.photos.length === 1 ? '' : 's'} shown.
                  </p>
                  {collection.photos.length ? (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {collection.photos.map((photo, index) => (
                        <PhotoCard
                          key={photo.id}
                          photo={photo}
                          position={index + 1}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3 rounded-[7px] bg-admin-panel px-4 py-8 text-center font-switzer text-[12px] text-admin-muted">
                      Upload photos to complete this collection.
                    </div>
                  )}
                </SectionCard>
              )}

              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                  Collection details
                </h2>
                <div className="mt-3 flex flex-col gap-3">
                  <Field label="Collection name *" error={errors.title}>
                    <Input
                      name="title"
                      defaultValue={collection?.title ?? ''}
                      placeholder="Community gatherings"
                      className={fieldClass}
                    />
                  </Field>
                  <Field label="Description">
                    <Textarea
                      name="description"
                      defaultValue={collection?.description ?? ''}
                      placeholder="A look at recent ministry gatherings."
                      className="min-h-[82px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] shadow-none"
                    />
                  </Field>
                  <Field label="Display order" error={errors.sortOrder}>
                    <Input
                      name="sortOrder"
                      type="number"
                      min="0"
                      defaultValue={collection?.sortOrder ?? 0}
                      className={fieldClass}
                    />
                  </Field>
                </div>
              </SectionCard>
            </div>

            <aside className="w-full shrink-0 lg:w-[292px]">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                  Publication
                </h2>
                <Badge
                  variant="outline"
                  className={`mt-3 rounded-full border-transparent px-3 py-[3px] font-switzer text-[11px] font-semibold ${
                    status === 'PUBLISHED'
                      ? 'bg-admin-success-bg text-admin-success-text'
                      : 'bg-admin-draft-bg text-admin-draft-text'
                  }`}
                >
                  {status === 'PUBLISHED' ? 'Published' : 'Draft'}
                </Badge>
                <label className="mt-3 flex flex-col gap-1.5">
                  <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                    Visibility
                  </span>
                  <select
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    className={`${fieldClass} w-full`}
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </label>
                <p className="mt-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Published collections appear on the public Gallery page.
                </p>
              </SectionCard>
            </aside>
          </section>
        </form>
      </div>
    </main>
  );
}

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-switzer text-[12px] font-semibold text-admin-ink">
        {label}
      </label>
      {children}
      {error && (
        <p className="font-switzer text-[12px] font-semibold text-admin-error-text">
          {error}
        </p>
      )}
    </div>
  );
}
