'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

import { restoreDeletedItem } from '@/lib/adminDeletedActions';
import { routes } from '@/routes';
import { Button } from '@/components/ui/button';

function restoreCopy(contentType) {
  if (contentType === 'Gallery') {
    return {
      module: 'Gallery',
      intro: 'This collection will return to Gallery as a draft. Restoring does not make it public.',
      button: 'Restore collection',
    };
  }
  if (contentType === 'Event') {
    return {
      module: 'Events',
      intro: 'This event will return to Events. Restoring does not automatically republish it to the website.',
      button: 'Restore event',
    };
  }
  if (contentType === 'Book') {
    return {
      module: 'Books',
      intro: 'This listing will return to Books with visibility off. Restoring does not make it public.',
      button: 'Restore book',
    };
  }
  if (contentType === 'Ministry') {
    return {
      module: 'Ministries',
      intro: 'This ministry will return to Ministries. Restoring does not automatically republish it to the website.',
      button: 'Restore ministry',
    };
  }
  if (contentType === 'Team member') {
    return {
      module: 'Team members',
      intro: 'This team member will return to Team and testimonials. Restoring does not automatically republish it to the website.',
      button: 'Restore team member',
    };
  }
  if (contentType === 'Testimonial') {
    return {
      module: 'Testimonials',
      intro: 'This testimonial will return to Testimonials. Restoring does not automatically republish it to the website.',
      button: 'Restore testimonial',
    };
  }
  return {
    module: 'content',
    intro: 'This item will return to its original module. Restoring does not automatically republish it to the website.',
    button: 'Restore item',
  };
}

export default function RestoreDeletedForm({ item }) {
  const { intro, button } = restoreCopy(item.contentType);
  return (
    <form
      action={restoreDeletedItem}
      className="flex flex-col gap-[19px]"
    >
      <Link
        href={routes.adminDeleted}
        className="flex w-fit items-center gap-[7px] font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
      >
        <ArrowLeft aria-hidden="true" className="size-[14px] text-admin-red" />
        Recently deleted
      </Link>

      <section className="flex items-center justify-between gap-9">
        <div className="flex flex-col gap-3">
          <h1 className="font-lora text-[36px] font-medium leading-[49px] text-admin-ink">
            Restore deleted item
          </h1>
          <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
            Return an item to its original module.
          </p>
        </div>
      </section>

      <section className="flex justify-center">
        <div className="flex w-[520px] shrink-0 flex-col gap-12">
          <div className="flex flex-col gap-12 rounded-[9px] border border-admin-border bg-white p-[15px_17px]">
            <div className="flex flex-col gap-3">
              <h2 className="font-lora text-[20px] font-medium leading-[27px] text-admin-ink">
                Restore {item.title}?
              </h2>
              <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
                {intro}
              </p>
            </div>

            <div className="flex flex-col gap-4 rounded-[7px] bg-[#F5F1ED] p-[11px_13px]">
              <p className="font-switzer text-[12px] font-semibold leading-[17px] text-[#722F2F]">
                {item.timeRemaining}
              </p>
              <p className="font-switzer text-[12px] leading-[17px] text-[#4B5563]">
                The item is still within the 30-day recovery window.
              </p>
            </div>

            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="collection" value={item.collection} />

            <div className="flex items-center justify-end gap-8">
              <Button variant="admin-outline" size="sm" asChild>
                <Link href={routes.adminDeleted}>Cancel</Link>
              </Button>
              <Button type="submit" variant="admin" size="sm">
                {button}
              </Button>
            </div>
          </div>
        </div>
      </section>
    </form>
  );
}
