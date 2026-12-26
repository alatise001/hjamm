import "server-only";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { cache } from "react";

import { db } from "@/prisma/db";
import { newId } from "@/lib/defaults";
import { incrementRateLimit } from "@/lib/data/admin/auth";
import {
  databaseError,
  logServerError,
  rateLimited,
} from "@/lib/errors";

function dtoPhoto(photo) {
  return {
    id: String(photo.id),
    imageUrl: photo.imageUrl,
    caption: photo.caption,
    sortOrder: photo.sortOrder,
  };
}

async function publicGalleryData() {
  const [collections, photos] = await Promise.all([
    db.orm.gallery_collections.where({}).all(),
    db.orm.gallery_photos.where({}).all(),
  ]);
  const approved = photos.filter(
    (photo) => photo.status === "APPROVED" && !photo.deletedAt,
  );
  return collections
    .filter((collection) => collection.isPublished && !collection.deletedAt)
    .map((collection) => {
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
      return {
        id: String(collection.id),
        title: collection.title,
        description: collection.description,
        coverImageUrl:
          collection.coverImageUrl || collectionPhotos[0]?.imageUrl || null,
        slug: collection.slug,
        year: collection.year,
        sortOrder: collection.sortOrder,
        photos: collectionPhotos.map(dtoPhoto),
      };
    })
    .filter((collection) => collection.photos.length > 0)
    .sort(
      (left, right) =>
        left.sortOrder - right.sortOrder ||
        left.title.localeCompare(right.title),
    );
}

export const getPublicGalleryCollections = cache(
  async function getPublicGalleryCollections() {
    try {
      return await publicGalleryData();
    } catch (error) {
      logServerError(error, { action: "getPublicGalleryCollections" });
      throw databaseError();
    }
  },
);

export async function rateLimitGallerySubmission(scope = "submission") {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  const ip = forwarded
    ? forwarded.split(",")[0].trim()
    : headerList.get("x-real-ip") || "unknown";
  const identifier = `gallery:${scope}:${createHash("sha256")
    .update(ip)
    .digest("hex")
    .slice(0, 32)}`;
  const rate = await incrementRateLimit({
    identifier,
    windowSeconds: 60 * 60,
  });
  if (rate.count > 5) throw rateLimited();
}

export async function createPublicGallerySubmission({
  imageUrl,
  caption,
  submittedBy,
  submittedEmail,
}) {
  await rateLimitGallerySubmission();
  try {
    return await db.orm.gallery_photos.create({
      id: newId(),
      imageUrl,
      caption: caption || null,
      sortOrder: 0,
      source: "PUBLIC",
      status: "PENDING",
      submittedBy: submittedBy || null,
      submittedEmail: submittedEmail || null,
      deletedAt: null,
      collectionId: null,
    });
  } catch (error) {
    logServerError(error, { action: "createPublicGallerySubmission" });
    throw databaseError();
  }
}
