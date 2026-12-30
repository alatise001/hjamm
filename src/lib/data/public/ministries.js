import "server-only";

import { cache } from "react";

import { db } from "@/prisma/db";
import { newId, isObjectIdString } from "@/lib/defaults";
import {
  databaseError,
  logServerError,
  validationError,
} from "@/lib/errors";

function isPublicMinistry(ministry) {
  return ministry.isVisible && !ministry.deletedAt;
}

function toPublicMinistry(ministry) {
  return {
    id: String(ministry.id),
    name: ministry.name,
    slug: ministry.slug,
    coordinatorName: ministry.coordinatorName,
    coordinatorImageUrl: ministry.coordinatorImageUrl ?? null,
    description: ministry.description,
    meetingSchedule: ministry.meetingSchedule,
    meetingLinks: Array.isArray(ministry.meetingLinks)
      ? ministry.meetingLinks
      : [],
    contactPhone: ministry.contactPhone,
    contactEmail: ministry.contactEmail,
    imageUrl: ministry.imageUrl,
    sortOrder: ministry.sortOrder,
  };
}

export const getPublicMinistries = cache(async function getPublicMinistries() {
  try {
    const records = await db.orm.ministries.where({}).all();
    return records
      .filter(isPublicMinistry)
      .sort(
        (left, right) =>
          left.sortOrder - right.sortOrder ||
          left.name.localeCompare(right.name),
      )
      .map(toPublicMinistry);
  } catch (error) {
    logServerError(error, { action: "getPublicMinistries" });
    throw databaseError();
  }
});

export const getPublicMinistry = cache(async function getPublicMinistry(slug) {
  if (typeof slug !== "string" || !slug) {
    throw validationError("Invalid ministry slug.");
  }
  try {
    const ministry = await db.orm.ministries.where({ slug }).first();
    return ministry && isPublicMinistry(ministry)
      ? toPublicMinistry(ministry)
      : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getPublicMinistry" });
    throw databaseError();
  }
});

export async function createVolunteerApplicationData({
  name,
  email,
  phone,
  ministryId,
}) {
  if (ministryId !== null && !isObjectIdString(ministryId)) {
    throw validationError("Invalid ministry selection.");
  }

  try {
    let ministry = null;
    if (ministryId) {
      ministry = await db.orm.ministries.where({ id: ministryId }).first();
      if (!ministry || !isPublicMinistry(ministry)) {
        throw validationError("Choose a current visible ministry.");
      }
    }

    return await db.orm.volunteer_applications.create({
      id: newId(),
      name,
      email,
      phone,
      message: ministry ? `Applied to ${ministry.name}.` : "General application.",
      status: "NEW",
      ministryId,
      handledAt: null,
      handledById: null,
    });
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "createVolunteerApplicationData" });
    throw databaseError();
  }
}
