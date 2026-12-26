'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useActionState } from 'react';

import { restoreDeletedItem } from '@/lib/adminDeletedActions';
import { routes } from '@/routes';
import SectionCard from '@/components/admin/sectionCard';
import { Button } from '@/components/ui/button';

export default function RestoreDeletedForm({ item }) {
  const [state, formAction, pending] = useActionState(restoreDeletedItem, null);
  const copy = restoreCopy(item.contentType);

  return (
    <form action={formAction}>
      <Link
        href={routes.adminDeleted}
        className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Recently deleted
      </Link>
      <section className="mt-[19px]">
        <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
          Restore deleted item
        </h1>
        <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
          Return an item to its original module.
        </p>
      </section>

      {state && !state.ok && (
        <p
          role="alert"
          className="mt-4 rounded-[7px] border border-admin-error-border bg-admin-error-bg px-3 py-2 font-switzer text-[12px] text-admin-error-text"
        >
          {state.message || 'Unable to restore this item.'}
        </p>
      )}

      <div className="mt-[19px] flex justify-center">
        <SectionCard className="w-full max-w-[520px] p-[15px_17px]">
          <h2 className="font-gambetta text-[20px] font-medium text-admin-ink">
            Restore {item.title}?
          </h2>
          <p className="mt-3 font-switzer text-[13px] leading-[19px] text-admin-muted">
            {copy.intro}
          </p>
          <div className="mt-3 rounded-[7px] bg-admin-panel px-[11px] py-[13px]">
            <p className="font-switzer text-[12px] font-semibold text-admin-red-dark">
              {item.timeRemaining} remaining
            </p>
            <p className="mt-1 font-switzer text-[12px] leading-[17px] text-admin-muted">
              The item is still within the 30-day recovery window.
            </p>
          </div>
          <input type="hidden" name="id" value={item.id} />
          <div className="mt-4 flex justify-end gap-2">
            <Button asChild variant="admin-outline" size="sm">
              <Link href={routes.adminDeleted}>Cancel</Link>
            </Button>
            <Button type="submit" variant="admin" size="sm" disabled={pending}>
              {pending ? 'Restoring…' : copy.button}
            </Button>
          </div>
        </SectionCard>
      </div>
    </form>
  );
}

function restoreCopy(contentType) {
  const copy = {
    Gallery: {
      intro:
        'This collection will return to Gallery as a draft. Restoring does not make it public.',
      button: 'Restore collection',
    },
    Event: {
      intro:
        'This event will return to Events as a draft. Restoring does not automatically republish it.',
      button: 'Restore event',
    },
    Book: {
      intro:
        'This listing will return to Books with visibility off. Restoring does not make it public.',
      button: 'Restore book',
    },
    Ministry: {
      intro:
        'This ministry will return to Ministries hidden from the public website.',
      button: 'Restore ministry',
    },
    'Team member': {
      intro:
        'This team member will return hidden from the public About Us page.',
      button: 'Restore team member',
    },
    Testimonial: {
      intro:
        'This testimonial will return as pending and will not be public until approved.',
      button: 'Restore testimonial',
    },
    'Gallery photo': {
      intro:
        'This photo will return as pending moderation and will not be public until approved.',
      button: 'Restore photo',
    },
  };
  return (
    copy[contentType] || {
      intro:
        'This item will return to its original module without being republished.',
      button: 'Restore item',
    }
  );
}
