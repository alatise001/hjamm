'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';

import ContentImageUpload from '@/components/admin/contentImageUpload';
import SectionCard from '@/components/admin/sectionCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { routes } from '@/routes';

const fieldClass =
  'h-[39px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] text-admin-muted shadow-none';

// Shared Figma-aligned Book editor for add and edit.
export default function BooksForm({ entry, action }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, null);
  const isEdit = Boolean(entry);
  const [isVisible, setIsVisible] = useState(
    isEdit ? entry?.isVisible !== false : true,
  );
  const errors = state?.fieldErrors || {};

  useEffect(() => {
    if (state?.ok) router.push(routes.adminBooks);
  }, [router, state?.ok]);

  function saveDraft(event) {
    event.preventDefault();
    setIsVisible(false);
    event.currentTarget.form.elements.isActive.value = 'false';
    event.currentTarget.form.requestSubmit();
  }

  return (
    <form action={formAction} className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <input type="hidden" name="isActive" value={String(isVisible)} />
        <input type="hidden" name="currency" value={entry?.currency || 'USD'} />
        {isEdit && (
          <>
            <input type="hidden" name="bookId" value={entry.id} />
            <input
              type="hidden"
              name="currentCoverImageUrl"
              value={entry.coverImageUrl || ''}
            />
          </>
        )}

        <Link
          href={routes.adminBooks}
          className="inline-flex items-center gap-2 font-switzer text-[12px] font-semibold text-admin-red"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Books
        </Link>

        <section className="mt-[19px] flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              {isEdit ? 'Edit book' : 'Add book'}
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              {isEdit
                ? `Update the listing and visibility for ${entry.title}.`
                : 'Add a book to the catalogue and choose where it is shown.'}
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="admin-outline" size="sm">
              <Link href={routes.adminBooks}>Cancel</Link>
            </Button>
            {!isEdit && (
              <Button
                type="button"
                variant="admin-outline"
                size="sm"
                disabled={pending}
                onClick={saveDraft}
              >
                Save draft
              </Button>
            )}
            <Button type="submit" variant="admin" size="sm" disabled={pending}>
              {pending
                ? 'Saving…'
                : isEdit
                  ? 'Save changes'
                  : 'Publish book'}
            </Button>
          </div>
        </section>

        {state && !state.ok && (
          <section
            role="alert"
            className="mt-[19px] rounded-[7px] border border-admin-error-border bg-admin-error-bg px-[13px] py-[11px]"
          >
            <div className="flex gap-3">
              <span className="inline-flex size-[21px] shrink-0 items-center justify-center rounded-full bg-admin-error-text font-switzer text-[12px] font-semibold text-white">
                !
              </span>
              <div>
                <p className="font-switzer text-[14px] font-semibold text-admin-error-text">
                  Couldn’t {isEdit ? 'save' : 'add'} this book
                </p>
                <p className="font-switzer text-[13px] text-admin-error-text">
                  Fix the highlighted fields and try again.
                </p>
              </div>
            </div>
          </section>
        )}

        <section className="mt-[19px] flex flex-col gap-[15px] lg:flex-row lg:items-start">
          <SectionCard className="min-w-0 flex-1 p-[15px_17px]">
            <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
              Book details
            </h2>
            <p className="mt-1 font-switzer text-[12px] leading-[17px] text-admin-muted">
              Fields marked * are required.
            </p>

            <div className="mt-3 flex flex-col gap-3">
              <Field label="Title *" error={errors.title}>
                <Input
                  name="title"
                  defaultValue={entry?.title ?? ''}
                  placeholder="Enter the book title"
                  className={fieldClassWithError(fieldClass, errors.title)}
                  required
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Author *" error={errors.author}>
                  <Input
                    name="author"
                    defaultValue={entry?.author ?? ''}
                    placeholder="Enter author name"
                    className={fieldClassWithError(fieldClass, errors.author)}
                    required
                  />
                </Field>
                <Field label="Price (₦)" error={errors.price}>
                  <Input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    defaultValue={entry?.price ?? ''}
                    placeholder="0.00"
                    className={fieldClassWithError(fieldClass, errors.price)}
                    required
                  />
                </Field>
              </div>

              <Field label="Description">
                <Textarea
                  name="description"
                  defaultValue={entry?.description ?? ''}
                  placeholder="Write a short description."
                  className="min-h-[82px] rounded-[6px] border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] shadow-none"
                />
              </Field>

              <Field
                label="External purchase link"
                error={errors.purchaseUrl}
              >
                <Input
                  name="purchaseUrl"
                  type="url"
                  defaultValue={entry?.purchaseUrl ?? ''}
                  placeholder="https://…"
                  className={fieldClassWithError(
                    fieldClass,
                    errors.purchaseUrl,
                  )}
                />
              </Field>

              <Field label="Display order" error={errors.sortOrder}>
                <Input
                  name="sortOrder"
                  type="number"
                  min="0"
                  defaultValue={entry?.sortOrder ?? ''}
                  placeholder="Next available position"
                  className={fieldClassWithError(fieldClass, errors.sortOrder)}
                />
              </Field>
            </div>
          </SectionCard>

          <aside className="flex w-full shrink-0 flex-col gap-[13px] lg:w-[292px]">
            <SectionCard className="p-[15px_17px]">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                {isEdit ? 'Visibility' : 'Publication'}
              </h2>
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={`rounded-full border-transparent px-3 py-[3px] font-switzer text-[11px] font-semibold ${
                      isVisible
                        ? 'bg-admin-success-bg text-admin-success-text'
                        : 'bg-admin-draft-bg text-admin-draft-text'
                    }`}
                  >
                    {isVisible ? 'Published' : 'Draft'}
                  </Badge>
                </div>
                <Switch
                  checked={isVisible}
                  onCheckedChange={setIsVisible}
                  aria-label="Book visibility"
                />
              </div>
              <p className="mt-3 font-switzer text-[12px] leading-[17px] text-admin-muted">
                {isEdit
                  ? 'Switch off to hide this book from Home and Books.'
                  : 'Purchases take place at the external link. A draft is not shown on the website.'}
              </p>
            </SectionCard>

            <SectionCard className="p-[15px_17px]">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Book cover
              </h2>
              <div className="mt-3 rounded-[7px] border border-admin-border bg-admin-panel p-3">
                <ContentImageUpload
                  kind="books"
                  initialUrl={entry?.coverImageUrl}
                  label={isEdit ? 'Replace cover' : 'Choose cover image'}
                  buttonVariant={isEdit ? 'link' : 'outline'}
                  showHint={!isEdit}
                  previewClassName="h-[130px] w-[105px]"
                />
              </div>
            </SectionCard>
          </aside>
        </section>
      </div>
    </form>
  );
}

function fieldClassWithError(className, error) {
  return `${className} ${
    error ? 'border-admin-error-field bg-admin-error-bg' : ''
  }`;
}

function Field({ label, error, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
        {label}
      </label>
      {children}
      {error && (
        <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-error-text">
          {error}
        </p>
      )}
    </div>
  );
}
