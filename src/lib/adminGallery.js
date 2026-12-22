import { cache } from 'react';

import { db } from '@/prisma/db';
import { formatSubmissionTime, shortId } from '@/lib/adminDashboard';

export const getAdminCollections = cache(async (filters) => {
  const { search = '', sort = 'recent', simple = false } = filters;

  let collections = await db.orm.gallery_collections
    .where({ deletedAt: null })
    .orderBy({ sortOrder: 1 })
    .all();

  if (search) {
    const query = search.toLowerCase();
    collections = collections.filter((c) =>
      c.title.toLowerCase().includes(query),
    );
  }

  if (sort === 'oldest') {
    collections.sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt));
  } else if (sort === 'name') {
    collections.sort((a, b) => a.title.localeCompare(b.title));
  }

  if (simple) {
    return collections.map((c) => ({ id: c.id, title: c.title }));
  }

  return collections.map((c) => ({
    id: c.id,
    title: c.title,
    coverImage: c.coverImageUrl || null,
    photoCount: c._count?.photos || 0,
    updatedAt: c.updatedAt,
  }));
});

export const getAdminCollection = cache(async (id) => {
  const collection = await db.orm.gallery_collections
    .where({ id, deletedAt: null })
    .first();

  if (!collection) {
    return null;
  }

  const photos = await db.orm.gallery_photos
    .where({ collectionId: id, deletedAt: null })
    .orderBy({ createdAt: -1 })
    .all();

  return {
    ...collection,
    photos,
  };
});

export const getPendingPhotosCount = cache(async () => {
  const photos = await db.orm.gallery_photos
    .where({ status: 'PENDING', deletedAt: null })
    .all();

  return photos.length;
});

export const getPendingPhotos = cache(async () => {
  const photos = await db.orm.gallery_photos
    .where({ status: 'PENDING', deletedAt: null })
    .orderBy({ createdAt: -1 })
    .with({ collection: true })
    .all();

  return photos;
});

export async function updateGalleryCollection(id, data) {
  const { title, description, isPublished, sortOrder } = data;

  const updateData = {
    updatedAt: new Date(),
  };

  if (title !== undefined) {
    updateData.title = title;
  }
  if (description !== undefined) {
    updateData.description = description;
  }
  if (isPublished !== undefined) {
    updateData.isPublished = isPublished;
  }
  if (sortOrder !== undefined) {
    updateData.sortOrder = Number(sortOrder);
  }

  await db.orm.gallery_collections.where({ id }).update(updateData);

  return { ok: true };
}

export const getAdminPhoto = cache(async (id) => {
  const photo = await db.orm.gallery_photos
    .where({ id, deletedAt: null })
    .first();

  return photo || null;
});

export const getSubmittedPhoto = cache(async (id) => {
  const photo = await db.orm.gallery_photos
    .where({ id, status: 'PENDING', deletedAt: null })
    .with({ collection: true })
    .first();

  return photo || null;
});

export async function approveSubmittedPhoto(id, data) {
  const { collectionId, caption } = data;

  const updateData = {
    status: 'APPROVED',
    collectionId,
    caption,
    approvedAt: new Date(),
    updatedAt: new Date(),
  };

  await db.orm.gallery_photos.where({ id }).update(updateData);

  return { ok: true };
}

export async function rejectSubmittedPhoto(id) {
  await db.orm.gallery_photos.where({ id }).update({
    status: 'REJECTED',
    deletedAt: new Date(),
    updatedAt: new Date(),
  });

  return { ok: true };
}

export async function updateGalleryPhoto(id, data) {
  const { caption, sortOrder } = data;

  const updateData = {
    updatedAt: new Date(),
  };

  if (caption !== undefined) {
    updateData.caption = caption;
  }
  if (sortOrder !== undefined) {
    updateData.sortOrder = Number(sortOrder);
  }

  await db.orm.gallery_photos.where({ id }).update(updateData);

  return { ok: true };
}

export async function deleteGalleryPhoto(id) {
  await db.orm.gallery_photos.where({ id }).update({
    deletedAt: new Date(),
  });

  return { ok: true };
}

