'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

import { approvePhoto, rejectPhoto } from '@/lib/adminGalleryActions';
import { routes } from '@/routes';
import { formatSubmissionTime } from '@/lib/date';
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

// Moderation leaf for approving or rejecting one pending public photo.
export default function GalleryModerationForm({ photo, collections }) {
  const router = useRouter();
  const [collectionId, setCollectionId] = useState('');
  const [caption, setCaption] = useState(photo.caption || '');
  const [pending, setPending] = useState('');
  const [message, setMessage] = useState('');

  async function runAction(action) {
    setPending(action);
    setMessage('');
    const formData = new FormData();
    formData.set('id', photo.id);
    if (action === 'approved') {
      formData.set('collectionId', collectionId);
      formData.set('caption', caption);
    }
    const result =
      action === 'approved'
        ? await approvePhoto(formData)
        : await rejectPhoto(formData);
    setPending('');
    if (!result.ok) {
      setMessage(result.message || 'Unable to moderate this photo.');
      return;
    }
    router.push(
      `${routes.adminReviewSubmittedPhoto(photo.id)}/success?action=${action}`,
    );
    router.refresh();
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={`${routes.adminGallery}?tab=submitted`}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Submitted photos
        </Link>
        <section className="mt-[19px]">
          <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
            Review submitted photo
          </h1>
          <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
            Decide whether to add this submission to a public collection.
          </p>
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
              {photo.caption || 'Untitled submission'}
            </h2>
            <div className="relative mt-3 aspect-[16/9] overflow-hidden rounded-[6px] bg-admin-panel">
              <Image
                src={photo.imageUrl}
                alt={photo.caption || 'Submitted gallery photo'}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <p className="mt-3 font-switzer text-[12px] text-admin-muted">
              Submitted {formatSubmissionTime(new Date(photo.createdAt))}
              {photo.submittedBy ? ` by ${photo.submittedBy}` : ''}
            </p>
          </SectionCard>
          <aside className="w-full shrink-0 lg:w-[292px]">
            <SectionCard className="p-[15px_17px]">
              <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
                Moderation
              </h2>
              <label className="mt-3 flex flex-col gap-1.5">
                <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                  Destination collection *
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
              <label className="mt-3 flex flex-col gap-1.5">
                <span className="font-switzer text-[12px] font-semibold text-admin-ink">
                  Public caption
                </span>
                <Input
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  maxLength={500}
                  className="h-[39px] border-admin-border font-switzer text-[13px]"
                />
              </label>
              <p className="mt-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
                Approval adds the photo to the selected collection. Rejected
                photos remain unpublished.
              </p>
              <div className="mt-3 flex gap-2">
                <Button
                  type="button"
                  variant="admin-outline"
                  size="sm"
                  disabled={Boolean(pending)}
                  onClick={() => runAction('rejected')}
                >
                  Reject photo
                </Button>
                <Button
                  type="button"
                  variant="admin"
                  size="sm"
                  disabled={!collectionId || Boolean(pending)}
                  onClick={() => runAction('approved')}
                >
                  {pending ? 'Saving…' : 'Approve photo'}
                </Button>
              </div>
            </SectionCard>
          </aside>
        </section>
      </div>
    </main>
  );
}
