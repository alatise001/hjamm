import { formatSubmissionTime, shortId } from '@/lib/adminDashboard';

export const collections = [
  {
    id: 'gc-00000001',
    title: 'Sunday Services',
    description: 'Photos from weekly Sunday worship services.',
    coverImageUrl: null,
    isPublished: true,
    sortOrder: 1,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 40),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    _count: { photos: 12 },
  },
  {
    id: 'gc-00000002',
    title: 'Youth Camp 2026',
    description: 'Memories from the annual youth camp.',
    coverImageUrl: null,
    isPublished: true,
    sortOrder: 2,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 90),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 20),
    _count: { photos: 8 },
  },
  {
    id: 'gc-00000003',
    title: 'Choir Rehearsals',
    description: 'Behind the scenes of the choir.',
    coverImageUrl: null,
    isPublished: false,
    sortOrder: 3,
    deletedAt: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    _count: { photos: 0 },
  },
];

const photos = [
  {
    id: 'gp-00000001',
    collectionId: 'gc-00000001',
    title: 'Sunday service 1',
    caption: 'Worship team leading praise.',
    imageUrl: '/uploads/gallery/sample-1.jpg',
    status: 'APPROVED',
    deletedAt: null,
    sortOrder: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10),
    collection: collections[0],
  },
  {
    id: 'gp-00000002',
    collectionId: 'gc-00000002',
    title: 'Youth camp photo',
    caption: 'Group photo around the fire.',
    imageUrl: '/uploads/gallery/sample-2.jpg',
    status: 'PENDING',
    deletedAt: null,
    sortOrder: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    collection: collections[1],
  },
  {
    id: 'gp-00000003',
    collectionId: 'gc-00000003',
    title: 'Choir practice',
    caption: null,
    imageUrl: '/uploads/gallery/sample-3.jpg',
    status: 'PENDING',
    deletedAt: null,
    sortOrder: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1),
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1),
    collection: collections[2],
  },
];

export const getAdminCollections = async (filters) => {
  const { search = '', sort = 'recent', simple = false } = filters;
  let list = collections.filter((c) => !c.deletedAt);

  if (search) {
    const query = search.toLowerCase();
    list = list.filter((c) => c.title.toLowerCase().includes(query));
  }

  if (sort === 'oldest') {
    list = [...list].sort(
      (a, b) => new Date(a.updatedAt) - new Date(b.updatedAt),
    );
  } else if (sort === 'name') {
    list = [...list].sort((a, b) => a.title.localeCompare(b.title));
  } else {
    list = [...list].sort((a, b) => b.updatedAt - a.updatedAt);
  }

  if (simple) {
    return list.map((c) => ({ id: c.id, title: c.title }));
  }

  return list.map((c) => ({
    id: c.id,
    title: c.title,
    coverImage: c.coverImageUrl || null,
    photoCount: c._count?.photos || 0,
    updatedAt: c.updatedAt,
  }));
};

export const getAdminCollection = async (id) => {
  const collection = collections.find((c) => String(c.id) === String(id));
  if (!collection) return null;
  const collectionPhotos = photos.filter(
    (p) => String(p.collectionId) === String(id) && !p.deletedAt,
  );
  return {
    ...collection,
    photos: collectionPhotos,
  };
};

export const getPendingPhotosCount = async () => {
  return photos.filter((p) => p.status === 'PENDING' && !p.deletedAt).length;
};

export const getPendingPhotos = async () => {
  return photos
    .filter((p) => p.status === 'PENDING' && !p.deletedAt)
    .sort((a, b) => b.createdAt - a.createdAt);
};

export async function updateGalleryCollection(id, data) {
  const { title, description, isPublished, sortOrder } = data;
  const updateData = { updatedAt: new Date() };
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (isPublished !== undefined) updateData.isPublished = isPublished;
  if (sortOrder !== undefined) updateData.sortOrder = Number(sortOrder);
  const index = collections.findIndex((c) => String(c.id) === String(id));
  if (index !== -1) {
    Object.assign(collections[index], updateData);
  }
  return { ok: true };
};

export const getAdminPhoto = async (id) => {
  const photo = photos.find((p) => String(p.id) === String(id) && !p.deletedAt);
  return photo || null;
};

export const getSubmittedPhoto = async (id) => {
  const photo = photos.find(
    (p) => String(p.id) === String(id) && p.status === 'PENDING' && !p.deletedAt,
  );
  return photo || null;
};

export async function approveSubmittedPhoto(id, data) {
  const { collectionId, caption } = data;
  const index = photos.findIndex((p) => String(p.id) === String(id));
  if (index !== -1) {
    photos[index].status = 'APPROVED';
    photos[index].collectionId = collectionId;
    photos[index].caption = caption;
    photos[index].approvedAt = new Date();
    photos[index].updatedAt = new Date();
  }
  return { ok: true };
}

export async function rejectSubmittedPhoto(id) {
  const index = photos.findIndex((p) => String(p.id) === String(id));
  if (index !== -1) {
    photos[index].status = 'REJECTED';
    photos[index].deletedAt = new Date();
    photos[index].updatedAt = new Date();
  }
  return { ok: true };
}

export async function updateGalleryPhoto(id, data) {
  const { caption, sortOrder } = data;
  const index = photos.findIndex((p) => String(p.id) === String(id) && !p.deletedAt);
  if (index !== -1) {
    if (caption !== undefined) photos[index].caption = caption;
    if (sortOrder !== undefined) photos[index].sortOrder = Number(sortOrder);
    photos[index].updatedAt = new Date();
  }
  return { ok: true };
}

export async function deleteGalleryPhoto(id) {
  const index = photos.findIndex((p) => String(p.id) === String(id));
  if (index !== -1) {
    photos[index].deletedAt = new Date();
  }
  return { ok: true };
}
