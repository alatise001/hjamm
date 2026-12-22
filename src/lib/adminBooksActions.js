'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { assertAdminSession } from '@/lib/auth';
import { db } from '@/prisma/db';
import { routes } from '@/routes';

const bookSchema = z.object({
  title: z.string().trim().min(1, 'Enter a book title.'),
  author: z.string().trim().min(1, 'Enter the author.'),
  price: z.string().trim().min(1, 'Enter the price.'),
  sortOrder: z.string().trim().optional().or(z.literal('')),
  description: z.string().trim().default(''),
  purchaseUrl: z.string().trim().default(''),
  coverImageUrl: z.string().trim().default(''),
  isVisible: z.boolean(),
});

function errorState(message, fieldErrors = {}) {
  return { ok: false, message, fieldErrors };
}

function parseForm(formData) {
  const raw = {
    title: formData.get('title'),
    author: formData.get('author'),
    price: formData.get('price'),
    sortOrder: formData.get('sortOrder'),
    description: formData.get('description'),
    purchaseUrl: formData.get('purchaseUrl'),
    coverImageUrl: formData.get('coverImageUrl'),
    isVisible: formData.get('isVisible') === 'true',
  };

  const parsed = bookSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors = {};

    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }

    return { data: null, fieldErrors };
  }

  return { data: parsed.data, fieldErrors: {} };
}

function slugify(title) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

async function nextSortOrder() {
  const entries = await db.orm.books.where({ deletedAt: null }).orderBy({ sortOrder: -1 }).first();

  return entries ? entries.sortOrder + 1 : 1;
}

export async function createBook(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const { data, fieldErrors } = parseForm(formData);

  if (!data) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  try {
    const sortOrder = data.sortOrder ? Number(data.sortOrder) : await nextSortOrder();
    if (Number.isNaN(sortOrder)) {
      return errorState('Enter a valid display order.', { sortOrder: 'Enter a valid display order.' });
    }
    const price = Number(data.price);

    if (Number.isNaN(price)) {
      return errorState('Enter a valid price.', { price: 'Enter a valid price.' });
    }

    const coverImageFile = formData.get('coverImage');
    let coverImageUrl = null;

    if (coverImageFile && coverImageFile.size > 0) {
      const bytes = await coverImageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      coverImageUrl = `data:${coverImageFile.type};base64,${buffer.toString('base64')}`;
    }

    await db.orm.books.create({
      id: (await import('mongodb')).ObjectId().toHexString(),
      title: data.title,
      slug: slugify(data.title),
      author: data.author,
      price,
      currency: 'NGN',
      coverImageUrl,
      description: data.description || null,
      purchaseUrl: data.purchaseUrl || null,
      sortOrder,
      isVisible: data.isVisible,
      deletedAt: null,
    });
  } catch (error) {
    console.error('Unable to create book', error);
    return errorState(
      error instanceof Error ? error.message : 'The book could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminBooks);
  redirect(`${routes.adminBooks}?created=${data.isVisible ? 'visible' : 'hidden'}&name=${encodeURIComponent(data.title)}`);
}

export async function updateBook(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const bookId = String(formData.get('bookId') ?? '');

  if (!bookId) {
    return errorState('The book could not be found.');
  }

  const { data, fieldErrors } = parseForm(formData);

  if (!data) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  let existing;

  try {
    existing = await db.orm.books.where({ id: bookId, deletedAt: null }).first();
  } catch {
    return errorState('The book could not be found.');
  }

  if (!existing) {
    return errorState('The book could not be found.');
  }

  try {
    const sortOrder = data.sortOrder ? Number(data.sortOrder) : existing.sortOrder;
    if (Number.isNaN(sortOrder)) {
      return errorState('Enter a valid display order.', { sortOrder: 'Enter a valid display order.' });
    }
    const price = Number(data.price);

    if (Number.isNaN(price)) {
      return errorState('Enter a valid price.', { price: 'Enter a valid price.' });
    }

    const coverImageFile = formData.get('coverImage');
    let coverImageUrl = existing.coverImageUrl;

    if (coverImageFile && coverImageFile.size > 0) {
      const bytes = await coverImageFile.arrayBuffer();
      const buffer = Buffer.from(bytes);
      coverImageUrl = `data:${coverImageFile.type};base64,${buffer.toString('base64')}`;
    }

    await db.orm.books.where({ id: bookId }).update({
      title: data.title,
      slug: slugify(data.title),
      author: data.author,
      price,
      currency: 'NGN',
      coverImageUrl,
      description: data.description || null,
      purchaseUrl: data.purchaseUrl || null,
      sortOrder,
      isVisible: data.isVisible,
    });
  } catch (error) {
    console.error('Unable to update book', error);
    return errorState(
      error instanceof Error ? error.message : 'The book could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminBooks);
  redirect(
    `${routes.adminBooks}?updated=${data.isVisible ? 'visible' : 'hidden'}&name=${encodeURIComponent(data.title)}`,
  );
}

export async function toggleBookVisible(bookId, isVisible) {
  await assertAdminSession();

  try {
    await db.orm.books.where({ id: bookId, deletedAt: null }).update({ isVisible: Boolean(isVisible) });
    revalidatePath(routes.adminBooks);
  } catch (error) {
    console.error('Unable to update book visibility', error);
    return { ok: false, message: 'Could not update visibility. Please try again.' };
  }

  return { ok: true };
}
