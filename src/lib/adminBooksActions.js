'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { isObjectIdString } from '@/lib/defaults';
import {
  createBookData,
  toggleBookVisibleData,
  updateBookData,
} from '@/lib/data/admin/content';
import { publicError } from '@/lib/errors';
import { resolveContentImage } from '@/lib/adminContentImageActions';

const bookSchema = z.object({
  title: z.string().trim().min(1, 'Title is required.').max(180),
  author: z.string().trim().min(1, 'Author is required.').max(180),
  price: z.coerce.number().min(0).max(999999),
  currency: z.enum(['USD', 'NGN']).default('USD'),
  description: z.string().trim().max(4000).optional(),
  purchaseUrl: z.string().trim().url('Enter a valid purchase URL.').max(4000),
  coverImageUrl: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        value.startsWith('/') ||
        z.string().url().safeParse(value).success,
      'Enter a valid cover image URL.',
    )
    .transform((value) => value || undefined)
    .optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean(),
});

function readForm(formData) {
  return {
    title: formData.get('title'),
    author: formData.get('author'),
    price: formData.get('price'),
    currency: formData.get('currency') || 'USD',
    description: formData.get('description') || undefined,
    purchaseUrl: formData.get('purchaseUrl'),
    coverImageUrl: formData.get('coverImageUrl') || '',
    sortOrder: formData.get('sortOrder') || 0,
    isVisible: formData.get('isActive') !== 'false',
  };
}

function revalidateBooks(book) {
  revalidatePath('/admin/books');
  revalidatePath('/books');
  revalidatePath('/');
  if (book?.slug) revalidatePath(`/books/${book.slug}`);
}

async function saveBook(formData, id) {
  await requireUser();
  const imagePublicId = String(formData.get('imagePublicId') || '');
  if (imagePublicId) {
    formData.set(
      'coverImageUrl',
      await resolveContentImage({ kind: 'books', publicId: imagePublicId }),
    );
  } else if (id) {
    const current = formData.get('currentCoverImageUrl');
    if (typeof current === 'string') formData.set('coverImageUrl', current);
  }
  const parsed = bookSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Invalid book details.',
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [
          issue.path.join('.'),
          issue.message,
        ]),
      ),
    };
  }
  const book = id
    ? await updateBookData({ id, ...parsed.data })
    : await createBookData(parsed.data);
  revalidateBooks(book);
  return { ok: true, message: 'Book saved.', bookId: book.id };
}

export async function createBook(previousState, formData) {
  void previousState;
  try {
    return await saveBook(formData);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function updateBook(previousState, formData) {
  void previousState;
  const id = formData.get('bookId');
  if (!isObjectIdString(id)) {
    return { ok: false, message: 'Invalid book id.', fieldErrors: {} };
  }
  try {
    return await saveBook(formData, id);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function toggleBookVisible(bookId, isVisible) {
  try {
    await requireUser();
    if (!isObjectIdString(bookId)) {
      return { ok: false, message: 'Invalid book id.' };
    }
    const book = await toggleBookVisibleData(bookId, Boolean(isVisible));
    revalidateBooks(book);
    return { ok: true };
  } catch (error) {
    return publicError(error);
  }
}
