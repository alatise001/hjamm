import Link from 'next/link';
import Image from 'next/image';
import { ChevronDown } from 'lucide-react';

import { routes } from '@/routes';
import { getSubmittedPhoto, getAdminCollections } from '@/lib/adminGallery';
import { approvePhoto, rejectPhoto } from '@/lib/adminGalleryActions';
import { formatSubmissionTime } from '@/lib/date';
import PageHeader from '@/components/admin/pageHeader';
import SectionCard from '@/components/admin/sectionCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { requireUser } from '@/lib/auth';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const photo = await getSubmittedPhoto(id);

  return {
    title: photo ? `Review: ${photo.caption} | HJAMM Admin` : 'Review submitted photo | HJAMM Admin',
  };
}

export default async function ReviewSubmittedPhotoPage({ params }) {
  await requireUser();
  const { id } = await params;
  const photo = await getSubmittedPhoto(id);
  const collections = await getAdminCollections({ simple: true });

  if (!photo) {
    return (
      <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
        <div className="mx-auto max-w-[1020px]">
          <Link
            href={routes.adminGallery}
            className="flex items-center gap-7 text-admin-red font-switzer text-[13px] font-semibold leading-[18px] mb-6"
          >
            ← Submitted photos
          </Link>
          <div className="text-center py-12">
            <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink mb-3">
              Photo not found
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              This submission no longer exists or has already been reviewed.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const suggestedCaption = photo.caption || '';
  const collectionTitle = photo.collection?.title || 'Unknown collection';
  const submittedAt = photo.createdAt ? formatSubmissionTime(new Date(photo.createdAt)) : '';

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={`${routes.adminGallery}?tab=submitted`}
          className="flex items-center gap-7 text-admin-red font-switzer text-[13px] font-semibold leading-[18px] mb-6"
        >
          ← Submitted photos
        </Link>

        <div className="flex items-center gap-9 mb-6">
          <div className="flex-1">
            <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
              Review submitted photo
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted mt-1">
              Decide whether to add this submission to a public collection.
            </p>
          </div>
        </div>

        <div className="flex gap-15">
          <div className="flex-1 min-w-0">
            <SectionCard className="p-0">
              <div className="p-[15px_17px] space-y-[12px]">
                <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                  {photo.caption || 'Untitled'}
                </h2>
                <div className="relative w-full aspect-[16/9] max-h-[360px] rounded-[6px] overflow-hidden bg-admin-panel">
                  <Image
                    src={photo.imageUrl}
                    alt={`Preview of ${photo.caption || 'submitted photo'}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority
                  />
                </div>
                <p className="font-switzer text-[13px] leading-[18px] text-admin-muted">
                  Suggested caption: {suggestedCaption}
                </p>
              </div>
            </SectionCard>
          </div>

          <div className="w-[322px] shrink-0">
            <SectionCard className="p-0">
              <div className="p-[15px_17px] space-y-[12px]">
                <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                  Moderation
                </h2>

                <span className="inline-flex items-center gap-2 rounded-[18px] bg-[#F7EFDB] px-3 py-1 font-switzer text-[11px] font-semibold leading-[15px] text-[#765318]">
                  Pending
                </span>

                <form action={approvePhoto}>
                  <input type="hidden" name="id" value={photo.id} />
                  <input type="hidden" name="caption" value={suggestedCaption} />

                  <div className="space-y-3">
                    <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink block">
                      Destination collection <span className="text-admin-red">*</span>
                    </label>
                    <Select name="collectionId" required>
                      <SelectTrigger
                        className="flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-ink data-[state=open]:text-admin-ink"
                      >
                        <SelectValue placeholder="Select collection" />
                        <ChevronDown className="size-[16px] text-admin-muted" aria-hidden="true" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                        {collections.map((collection) => (
                          <SelectItem
                            key={collection.id}
                            value={collection.id}
                            className="text-admin-ink"
                          >
                            {collection.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink block">
                      Public caption
                    </label>
                    <Input
                      name="caption"
                      defaultValue={suggestedCaption}
                      placeholder="Enter public caption"
                      className="rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-ink placeholder:text-admin-muted"
                    />
                  </div>

                  <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                    Approval adds the photo to the selected collection. Rejected photos are not published.
                  </p>

                  <div className="flex items-center gap-7 pt-2">
                    <form action={rejectPhoto}>
                      <input type="hidden" name="id" value={photo.id} />
                      <Button
                        type="submit"
                        variant="outline"
                        className="flex-1 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:bg-admin-panel"
                      >
                        Reject photo
                      </Button>
                    </form>
                    <Button
                      type="submit"
                      className="flex-1 rounded-[7px] bg-admin-red px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-white hover:opacity-90"
                    >
                      Approve photo
                    </Button>
                  </div>
                </form>
              </div>
            </SectionCard>
          </div>
        </div>
      </div>
    </main>
  );
}