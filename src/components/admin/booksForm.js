'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { createBook, updateBook } from '@/lib/adminBooksActions';
import { Button } from '@/components/ui/button';
import { routes } from '@/routes';

const fieldErrorStyles =
  'flex items-center gap-7 rounded-[6px] border border-[#A73B36] bg-[#FCF1EE] px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted';

const fieldDefaultStyles =
  'flex items-center gap-7 rounded-[6px] border border-admin-border bg-white px-[10px] py-[9px] font-switzer text-[13px] leading-[18px] text-admin-muted';

const errorTextStyles =
  'font-switzer text-[12px] font-semibold leading-[17px] text-[#8F2825]';

export default function BooksForm({ entry, action }) {
  const [state, formAction, isPending] = useActionState(action, null);
  const router = useRouter();
  const fieldErrors = state ? state.fieldErrors : {};

  const handleCancel = () => {
    router.push(routes.adminBooks);
  };

  const isEdit = !!entry;

  const inputFor = (name) => {
    const error = fieldErrors[name];
    return error ? { className: fieldErrorStyles } : { className: fieldDefaultStyles };
  };

  return (
    <form action={formAction} className="flex flex-col gap-[19px]">
      <input type="hidden" name="isActive" defaultValue="true" />
      {isEdit && <input name="bookId" type="hidden" value={entry.id} />}

      <Link
        href={routes.adminBooks}
        onClick={(event) => {
          event.preventDefault();
          handleCancel();
        }}
        className="flex items-center gap-7"
      >
        <span className="font-switzer text-[14px] font-semibold leading-[19px] text-admin-red">
          ←
        </span>
        <span className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-red">
          Books
        </span>
      </Link>

      {state && !state.ok && (
        <section className="flex items-center gap-11 rounded-[7px] border border-[#EAC1BA] bg-[#FCF1EE] px-[13px] py-[11px]">
          <section className="flex flex-col gap-3">
            <p className="font-switzer text-[14px] font-semibold leading-[20px] text-[#8F2825]">
              Couldn&apos;t {isEdit ? 'save' : 'add'} this book
            </p>
            <p className="font-switzer text-[13px] leading-[18px] text-[#8F2825]">
              Fix the highlighted fields and try again.
            </p>
          </section>
        </section>
      )}

      <section className="flex items-center justify-between gap-9">
        <div className="flex flex-col gap-3">
          <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
            {isEdit ? 'Edit book' : 'Add book'}
          </h1>
          <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
            {isEdit
              ? `Update the listing and visibility for ${entry.title}.`
              : 'Add a book to the catalogue and choose where it is shown.'}
          </p>
        </div>
        <div className="flex items-center gap-8">
          {isEdit ? (
            <>
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-7 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
              >
                Cancel
              </button>
              <Button type="submit" variant="admin-outline" size="sm" disabled={isPending}>
                {isPending ? 'Saving…' : 'Save changes'}
              </Button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancel}
                className="flex items-center gap-7 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  event.currentTarget.form.elements.namedItem('isActive').value = 'false';
                  event.currentTarget.form.requestSubmit();
                }}
                className="flex items-center gap-7 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
              >
                Save draft
              </button>
              <Button type="submit" variant="admin" size="sm" disabled={isPending}>
                {isPending ? 'Publishing…' : 'Publish book'}
              </Button>
            </>
          )}
        </div>
      </section>

      <section className="flex gap-[15px]">
        <section className="flex flex-col gap-[13px] flex-1">
          <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
            <div className="flex flex-col gap-3">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Book details
              </h2>
              <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                Fields marked * are required.
              </p>
            </div>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                Title *
              </label>
              <input
                name="title"
                type="text"
                defaultValue={entry?.title}
                placeholder="Enter the book title"
                {...inputFor('title')}
                required
              />
              {fieldErrors.title && <p className={errorTextStyles}>{fieldErrors.title}</p>}
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                Author *
              </label>
              <input
                name="author"
                type="text"
                defaultValue={entry?.author}
                placeholder="Enter author name"
                {...inputFor('author')}
                required
              />
              {fieldErrors.author && <p className={errorTextStyles}>{fieldErrors.author}</p>}
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                Price (₦)
              </label>
              <input
                name="price"
                type="text"
                defaultValue={entry?.price}
                placeholder="0.00"
                {...inputFor('price')}
                required
              />
              {fieldErrors.price && <p className={errorTextStyles}>{fieldErrors.price}</p>}
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                Description
              </label>
              <textarea
                name="description"
                defaultValue={entry?.description}
                placeholder="Write a short description."
                className={fieldDefaultStyles}
                rows={3}
              />
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                External purchase link
              </label>
              <input
                name="purchaseUrl"
                type="url"
                defaultValue={entry?.purchaseUrl}
                placeholder="https://…"
                className={fieldDefaultStyles}
              />
            </section>

            <section className="flex flex-col gap-5">
              <label className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                Display order
              </label>
              <input
                name="sortOrder"
                type="text"
                defaultValue={entry?.sortOrder}
                placeholder="Next available position"
                {...inputFor('sortOrder')}
              />
              {fieldErrors.sortOrder && <p className={errorTextStyles}>{fieldErrors.sortOrder}</p>}
            </section>
          </section>
        </section>

        <section className="flex flex-col gap-[13px] w-[292px]">
          {isEdit ? (
            <>
              <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Visibility
                </h2>
                <span className="inline-flex items-center rounded-full bg-admin-success-bg text-admin-success-text px-[9px] py-[3px] font-switzer text-[11px] font-semibold leading-[15px]">
                  Published
                </span>
                <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Hide the book to remove it from Home and Books.
                </p>
              </section>

              <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Book cover
                </h2>
                <section className="flex flex-col items-center gap-7 rounded-[7px] border border-admin-border bg-admin-panel px-[12px] py-[12px]">
                  {entry?.coverImageUrl ? (
                    <Image
                      src={entry.coverImageUrl}
                      alt="Book cover"
                      width={105}
                      height={130}
                      className="rounded-[6px] object-cover"
                      style={{ objectFit: 'cover' }}
                    />
                  ) : (
                    <div className="flex size-[105px] items-center justify-center rounded-[6px] bg-white px-3 text-center font-switzer text-[11px] leading-[15px] text-admin-muted">
                      No cover uploaded
                    </div>
                  )}
                  <Link
                    href={routes.adminBooks}
                    onClick={(event) => {
                      event.preventDefault();
                      handleCancel();
                    }}
                    className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
                  >
                    Replace cover
                  </Link>
                </section>
              </section>
            </>
          ) : (
            <>
              <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Publication
                </h2>
                <span className="inline-flex items-center rounded-full bg-admin-draft-bg text-admin-draft-text px-[9px] py-[3px] font-switzer text-[11px] font-semibold leading-[15px]">
                  Draft
                </span>
                <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Purchases take place at the external link. A draft is not shown on the website.
                </p>
              </section>

              <section className="flex flex-col gap-[12px] rounded-[9px] border border-admin-border bg-white px-[17px] py-[15px]">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Book cover
                </h2>
                <section className="flex flex-col items-center gap-7 rounded-[7px] border border-admin-border bg-admin-panel px-[12px] py-[12px]">
                  <p className="font-switzer text-[11px] leading-[15px] text-admin-muted">
                    JPG, PNG or WebP
                  </p>
                  <input
                    name="coverImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="w-full"
                  />
                  <button
                    type="button"
                    className="flex items-center gap-7 rounded-[7px] border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
                  >
                    Choose cover image
                  </button>
                </section>
              </section>
            </>
          )}
        </section>
      </section>
    </form>
  );
}
