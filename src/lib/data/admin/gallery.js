import "server-only";

import { cache } from "react";
import { MongoFieldFilter } from "@prisma/orm-mongo/query-ast/execution";

import { db } from "@/prisma/db";
import { requireRole } from "@/lib/auth";
import {
  generateSlug,
  isObjectIdString,
  newId,
  slugSuffix,
  withDefaults,
} from "@/lib/defaults";
import { appendAuditLog } from "@/lib/data/admin/audit";
import {
  conflict,
  databaseError,
  forbidden,
  logServerError,
  notFound,
  validationError,
} from "@/lib/errors";

function dto(value) {
  return {
    ...value,
    id: String(value.id),
    collectionId: value.collectionId ? String(value.collectionId) : null,
  };
}

async function requireEditor() {
  const user = await requireRole("EDITOR", "ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

async function resolveSlug(title, excludeId) {
  const base = generateSlug(title);
  if (!base) throw validationError("Unable to generate a collection slug.");

  let slug = base;
  let index = 1;
  while (index <= 50) {
    let query = db.orm.gallery_collections.where({ slug });
    if (excludeId) query = query.where(MongoFieldFilter.neq("id", excludeId));
    if (!(await query.first())) return slug;
    slug = slugSuffix(base, index);
    index += 1;
  }
  throw conflict("Unable to create a unique collection slug.");
}

async function getCollection(id) {
  if (!isObjectIdString(id)) throw validationError("Invalid collection id.");
  return db.orm.gallery_collections.where({ id }).first();
}

async function allCollections() {
  return (await db.orm.gallery_collections.where({}).all()).filter(
    (collection) => !collection.deletedAt,
  );
}

async function allPhotos() {
  return (await db.orm.gallery_photos.where({}).all()).filter(
    (photo) => !photo.deletedAt,
  );
}

export async function getAdminCollections({
  search = "",
  sort = "recent",
  simple = false,
} = {}) {
  await requireEditor();
  const query = String(search ?? "").trim().toLowerCase();
  try {
    const [collections, photos] = await Promise.all([
      allCollections(),
      allPhotos(),
    ]);
    const approved = photos.filter((photo) => photo.status === "APPROVED");
    const list = collections
      .filter(
        (collection) =>
          !query || collection.title.toLowerCase().includes(query),
      )
      .sort((left, right) => {
        if (sort === "oldest") return left.updatedAt - right.updatedAt;
        if (sort === "name") return left.title.localeCompare(right.title);
        return (
          right.updatedAt - left.updatedAt ||
          left.sortOrder - right.sortOrder
        );
      });

    return list.map((collection) => {
      const collectionPhotos = approved
        .filter(
          (photo) =>
            String(photo.collectionId) === String(collection.id),
        )
        .sort(
          (left, right) =>
            left.sortOrder - right.sortOrder ||
            left.createdAt - right.createdAt,
        );
      const entry = dto(collection);
      if (simple) return { id: entry.id, title: entry.title };
      return {
        ...entry,
        coverImage:
          entry.coverImageUrl || collectionPhotos[0]?.imageUrl || null,
        photoCount: collectionPhotos.length,
      };
    });
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminCollections" });
    throw databaseError();
  }
}

export const getAdminCollection = cache(async function getAdminCollection(id) {
  await requireEditor();
  try {
    const collection = await getCollection(id);
    if (!collection || collection.deletedAt) return null;
    const photos = (await allPhotos())
      .filter(
        (photo) =>
          photo.status === "APPROVED" &&
          String(photo.collectionId) === String(collection.id),
      )
      .sort(
        (left, right) =>
          left.sortOrder - right.sortOrder ||
          left.createdAt - right.createdAt,
      )
      .map(dto);
    return {
      ...dto(collection),
      coverImage: collection.coverImageUrl || photos[0]?.imageUrl || null,
      photoCount: photos.length,
      photos,
    };
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminCollection" });
    throw databaseError();
  }
});

export async function getPendingPhotosCount() {
  await requireEditor();
  try {
    return (await allPhotos()).filter(
      (photo) =>
        photo.source === "PUBLIC" && photo.status === "PENDING",
    ).length;
  } catch (error) {
    logServerError(error, { action: "getPendingPhotosCount" });
    throw databaseError();
  }
}

export async function getPendingPhotos() {
  await requireEditor();
  try {
    return (await allPhotos())
      .filter(
        (photo) =>
          photo.source === "PUBLIC" && photo.status === "PENDING",
      )
      .sort((left, right) => right.createdAt - left.createdAt)
      .map(dto);
  } catch (error) {
    logServerError(error, { action: "getPendingPhotos" });
    throw databaseError();
  }
}

export const getAdminPhoto = cache(async function getAdminPhoto(id) {
  await requireEditor();
  if (!isObjectIdString(id)) throw validationError("Invalid photo id.");
  try {
    const photo = await db.orm.gallery_photos.where({ id }).first();
    if (!photo || photo.deletedAt) return null;
    const collection = photo.collectionId
      ? await db.orm.gallery_collections
          .where({ id: String(photo.collectionId) })
          .first()
      : null;
    return { ...dto(photo), collection: collection ? dto(collection) : null };
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminPhoto" });
    throw databaseError();
  }
});

export const getSubmittedPhoto = cache(async function getSubmittedPhoto(id) {
  const photo = await getAdminPhoto(id);
  return photo?.status === "PENDING" && photo.source === "PUBLIC"
    ? photo
    : null;
});

export async function createGalleryCollectionData(input) {
  const user = await requireEditor();
  const defaults = withDefaults({}, "galleryCollection");
  try {
    const collection = await db.orm.gallery_collections.create({
      id: newId(),
      title: input.title,
      slug: await resolveSlug(input.title),
      description: input.description ?? null,
      coverImageUrl: null,
      year: null,
      sortOrder: input.sortOrder ?? defaults.sortOrder,
      isPublished: input.isPublished ?? defaults.isPublished,
      deletedAt: null,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "CREATE",
      entity: "GalleryCollection",
      entityId: collection.id,
      summary: `Created gallery collection "${collection.title}".`,
    });
    return dto(collection);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "createGalleryCollectionData" });
    throw databaseError();
  }
}

export async function updateGalleryCollection({ id, ...input }) {
  const user = await requireEditor();
  const collection = await getCollection(id);
  if (!collection || collection.deletedAt) throw notFound();
  try {
    const slug =
      input.title !== collection.title
        ? await resolveSlug(input.title, id)
        : collection.slug;
    await db.orm.gallery_collections.where({ id }).update({
      title: input.title,
      slug,
      description: input.description ?? null,
      sortOrder: input.sortOrder,
      isPublished: input.isPublished,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "GalleryCollection",
      entityId: id,
      summary: `Updated gallery collection "${input.title}".`,
    });
    return getAdminCollection(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateGalleryCollection" });
    throw databaseError();
  }
}

export async function createGalleryPhotos({ collectionId, photos }) {
  const user = await requireEditor();
  const collection = await getCollection(collectionId);
  if (!collection || collection.deletedAt) throw notFound();
  const existing = (await allPhotos()).filter(
    (photo) =>
      photo.status === "APPROVED" &&
      String(photo.collectionId) === String(collectionId),
  );
  let sortOrder = existing.reduce(
    (highest, photo) => Math.max(highest, photo.sortOrder),
    0,
  );
  const created = [];
  for (const photo of photos) {
    sortOrder += 1;
    const record = await db.orm.gallery_photos.create({
      id: newId(),
      imageUrl: photo.imageUrl,
      caption: photo.caption || null,
      sortOrder,
      source: "ADMIN",
      status: "APPROVED",
      submittedBy: null,
      submittedEmail: null,
      deletedAt: null,
      collectionId,
    });
    created.push(dto(record));
  }
  await appendAuditLog({
    userId: String(user.id),
    action: "CREATE",
    entity: "GalleryPhoto",
    entityId: collectionId,
    summary: `Uploaded ${created.length} photo${created.length === 1 ? "" : "s"} to "${collection.title}".`,
  });
  return created;
}

export async function updateGalleryPhoto({ id, caption, sortOrder }) {
  const user = await requireEditor();
  const photo = await getAdminPhoto(id);
  if (!photo) throw notFound();
  await db.orm.gallery_photos.where({ id }).update({ caption, sortOrder });
  await appendAuditLog({
    userId: String(user.id),
    action: "UPDATE",
    entity: "GalleryPhoto",
    entityId: id,
    summary: `Updated photo "${caption || id}".`,
  });
  return getAdminPhoto(id);
}

export async function softDeleteGalleryPhoto(id) {
  const user = await requireEditor();
  const photo = await getAdminPhoto(id);
  if (!photo) throw notFound();
  await db.orm.gallery_photos
    .where({ id })
    .update({ deletedAt: new Date() });
  await appendAuditLog({
    userId: String(user.id),
    action: "DELETE",
    entity: "GalleryPhoto",
    entityId: id,
    summary: `Moved gallery photo "${photo.caption || id}" to recently deleted.`,
  });
}

export async function approveSubmittedPhoto({
  id,
  collectionId,
  caption,
}) {
  const user = await requireEditor();
  const photo = await getSubmittedPhoto(id);
  if (!photo) throw notFound();
  const collection = await getCollection(collectionId);
  if (!collection || collection.deletedAt) {
    throw validationError("Choose an active destination collection.");
  }
  const photos = (await allPhotos()).filter(
    (entry) =>
      entry.status === "APPROVED" &&
      String(entry.collectionId) === String(collectionId),
  );
  const sortOrder = photos.reduce(
    (highest, entry) => Math.max(highest, entry.sortOrder),
    0,
  ) + 1;
  await db.orm.gallery_photos.where({ id }).update({
    status: "APPROVED",
    collectionId,
    caption: caption || null,
    sortOrder,
  });
  await appendAuditLog({
    userId: String(user.id),
    action: "APPROVE",
    entity: "GalleryPhoto",
    entityId: id,
    summary: `Approved submitted photo into "${collection.title}".`,
  });
  return getAdminPhoto(id);
}

export async function rejectSubmittedPhoto(id) {
  const user = await requireEditor();
  const photo = await getSubmittedPhoto(id);
  if (!photo) throw notFound();
  await db.orm.gallery_photos.where({ id }).update({ status: "REJECTED" });
  await appendAuditLog({
    userId: String(user.id),
    action: "REJECT",
    entity: "GalleryPhoto",
    entityId: id,
    summary: "Rejected submitted gallery photo.",
  });
  return { ...photo, status: "REJECTED" };
}
