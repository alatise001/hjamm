'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

import {
  deleteGalleryPhoto,
  saveGalleryPhoto,
} from '@/lib/adminGalleryActions';
import { routes } from '@/routes';
import SectionCard from '@/components/admin/sectionCard';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

// Editable gallery photo with caption, ordering, and soft-delete behavior.
export default function GalleryPhotoForm({ collection, photo, position }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});

  async function handleSubmit(event) {
    event.preventDefault();
    setPending(true);
    setMessage('');
    setErrors({});
    const formData = new FormData(event.currentTarget);
    formData.set('photoId', photo.id);
    const result = await saveGalleryPhoto(null, formData);
    setPending(false);
    if (!result.ok) {
      setErrors(result.fieldErrors || {});
      setMessage(result.message || 'Unable to save this photo.');
      return;
    }
    router.push(routes.adminManageGalleryCollection(collection.id));
    router.refresh();
  }

  async function removePhoto() {
    setPending(true);
    const result = await deleteGalleryPhoto(photo.id);
    setPending(false);
    if (!result.ok) {
      setMessage(result.message || 'Unable to delete this photo.');
      return;
    }
    router.push(routes.adminManageGalleryCollection(collection.id));
    router.refresh();
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminManageGalleryCollection(collection.id)}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          {collection.title}
        </Link>
        <form onSubmit={handleSubmit}>
          <section className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
                Edit gallery photo
              </h1>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                Update the caption and position of a published photo.
              </p>
            </div>
            <div className="flex gap-2">
              <Button asChild variant="admin-outline" size="sm">
                <Link href={routes.adminManageGalleryCollection(collection.id)}>
                  Cancel
                </Link>
              </Button>
              <Button
                type="submit"
                variant="admin"
                size="sm"
                disabled={pending}
              >
                {pending ? 'Saving…' : 'Save changes'}
              </Button>
            </div>
          </section>
          {message && (
            <p
              role="alert"
              className="mt-4 rounded-[7px] border border-admin-error-border bg-admin-error-bg px-3 py-2 font-switzer text-[12px] text-admin-error-text"
            >
              {message}
            </p>
          )}
          <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
            <SectionCard className="min-w-0 flex-1 p-[15px_17px]">
              <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                Photo preview
              </h2>
              <div className="relative mt-3 aspect-[16/9] w-full overflow-hidden rounded-[6px] bg-admin-panel">
                <Image
                  src={photo.imageUrl}
                  alt={photo.caption || 'Gallery photo'}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            </SectionCard>
            <aside className="w-full shrink-0 lg:w-[292px]">
              <SectionCard className="p-[15px_17px]">
                <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                  Photo details
                </h2>
                <label className="mt-3 flex flex-col gap-1.5">
                  <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                    Caption
                  </span>
                  <Input
                    name="caption"
                    defaultValue={photo.caption || ''}
                    maxLength={500}
                    className="h-[39px] border-admin-border font-switzer text-[13px]"
                  />
                  {errors.caption && (
                    <span className="font-switzer text-[12px] text-admin-error-text">
                      {errors.caption}
                    </span>
                  )}
                </label>
                <label className="mt-3 flex flex-col gap-1.5">
                  <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                    Position
                  </span>
                  <Input
                    name="sortOrder"
                    type="number"
                    min="1"
                    defaultValue={photo.sortOrder || position}
                    className="h-[39px] border-admin-border font-switzer text-[13px]"
                  />
                  {errors.sortOrder && (
                    <span className="font-switzer text-[12px] text-admin-error-text">
                      {errors.sortOrder}
                    </span>
                  )}
                </label>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      type="button"
                      className="mt-4 font-switzer text-[13px] font-semibold text-admin-red hover:underline"
                    >
                      Move photo to recently deleted
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this photo?</AlertDialogTitle>
                      <AlertDialogDescription>
                        The photo will move to Recently deleted and stay
                        recoverable for 30 days.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={removePhoto}>
                        Delete photo
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </SectionCard>
            </aside>
          </section>
        </form>
      </div>
    </main>
  );
}
