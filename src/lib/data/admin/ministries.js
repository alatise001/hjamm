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

function ministryToEntry(ministry) {
  return {
    ...ministry,
    id: String(ministry.id),
    meetingLinks: Array.isArray(ministry.meetingLinks)
      ? ministry.meetingLinks
      : [],
  };
}

async function requireEditor() {
  const user = await requireRole("EDITOR", "ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

async function resolveSlug(name, excludeId) {
  const base = generateSlug(name);
  if (!base) throw validationError("Unable to generate a ministry slug.");

  let slug = base;
  let index = 1;
  while (index <= 50) {
    let query = db.orm.ministries.where({ slug });
    if (excludeId) {
      query = query.where(MongoFieldFilter.neq("id", excludeId));
    }
    if (!(await query.first())) return slug;
    slug = slugSuffix(base, index);
    index += 1;
  }

  throw conflict("Unable to create a unique ministry slug.");
}

async function findMinistry(id) {
  if (!isObjectIdString(id)) throw validationError("Invalid ministry id.");
  return db.orm.ministries.where({ id }).first();
}

export async function getAdminMinistries({
  search = "",
  visibility = "all",
  page = 1,
  limit = 10,
} = {}) {
  await requireEditor();
  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(Math.max(1, Number(limit) || 10), 100);
  const query = typeof search === "string" ? search.trim().toLowerCase() : "";

  try {
    const records = await db.orm.ministries.where({}).all();
    const filtered = records
      .filter((ministry) => !ministry.deletedAt)
      .filter(
        (ministry) =>
          visibility === "all" ||
          ministry.isVisible === (visibility === "visible"),
      )
      .filter(
        (ministry) =>
          !query ||
          ministry.name.toLowerCase().includes(query) ||
          (ministry.coordinatorName ?? "").toLowerCase().includes(query),
      )
      .sort(
        (left, right) =>
          left.sortOrder - right.sortOrder ||
          left.name.localeCompare(right.name),
      );

    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(pageNumber, pageCount);

    return {
      ministries: filtered
        .slice((currentPage - 1) * pageSize, currentPage * pageSize)
        .map(ministryToEntry),
      total,
      pageCount,
      currentPage,
    };
  } catch (error) {
    logServerError(error, { action: "getAdminMinistries" });
    throw databaseError();
  }
}

export const getAdminMinistry = cache(async function getAdminMinistry(id) {
  await requireEditor();
  try {
    const ministry = await findMinistry(id);
    return ministry && !ministry.deletedAt ? ministryToEntry(ministry) : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminMinistry" });
    throw databaseError();
  }
});

export async function getAdminMinistriesCount() {
  await requireEditor();
  try {
    return (await db.orm.ministries.where({}).all()).filter(
      (ministry) => !ministry.deletedAt,
    ).length;
  } catch (error) {
    logServerError(error, { action: "getAdminMinistriesCount" });
    throw databaseError();
  }
}

export async function createMinistryData(input) {
  const user = await requireEditor();
  const defaults = withDefaults({}, "ministry");

  try {
    const ministry = await db.orm.ministries.create({
      id: newId(),
      name: input.name,
      slug: await resolveSlug(input.name),
      coordinatorName: input.coordinatorName ?? null,
      coordinatorImageUrl: input.coordinatorImageUrl ?? null,
      coordinatorImagePublicId: input.coordinatorImagePublicId ?? null,
      description: input.description,
      meetingSchedule: input.meetingSchedule ?? null,
      meetingLinks: input.meetingLinks ?? [],
      contactPhone: input.contactPhone ?? null,
      contactEmail: input.contactEmail ?? null,
      imageUrl: input.imageUrl ?? null,
      sortOrder: input.sortOrder ?? defaults.sortOrder,
      isVisible: input.isVisible ?? defaults.isVisible,
      deletedAt: null,
    });

    await appendAuditLog({
      userId: String(user.id),
      action: "CREATE",
      entity: "Ministry",
      entityId: ministry.id,
      summary: `Created ministry "${ministry.name}".`,
    });
    return ministryToEntry(ministry);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "createMinistryData" });
    throw databaseError();
  }
}

export async function updateMinistryData({ id, ...input }) {
  const user = await requireEditor();
  const ministry = await findMinistry(id);
  if (!ministry || ministry.deletedAt) throw notFound();

  const slug =
    input.name && input.name !== ministry.name
      ? await resolveSlug(input.name, id)
      : ministry.slug;

  try {
    await db.orm.ministries.where({ id }).update({
      name: input.name,
      slug,
      coordinatorName: input.coordinatorName ?? null,
      coordinatorImageUrl:
        input.coordinatorImageUrl !== undefined
          ? input.coordinatorImageUrl
          : (ministry.coordinatorImageUrl ?? null),
      coordinatorImagePublicId:
        input.coordinatorImagePublicId !== undefined
          ? input.coordinatorImagePublicId
          : (ministry.coordinatorImagePublicId ?? null),
      description: input.description,
      meetingSchedule: input.meetingSchedule ?? null,
      meetingLinks: input.meetingLinks ?? ministry.meetingLinks ?? [],
      contactPhone: input.contactPhone ?? null,
      contactEmail: input.contactEmail ?? null,
      imageUrl: input.imageUrl ?? ministry.imageUrl ?? null,
      imagePublicId: input.imagePublicId ?? ministry.imagePublicId ?? null,
      sortOrder: input.sortOrder,
      isVisible: input.isVisible,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "Ministry",
      entityId: id,
      summary: `Updated ministry "${input.name}".`,
    });
    return await getAdminMinistry(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateMinistryData" });
    throw databaseError();
  }
}

export async function updateMinistryImageData({
  id,
  imageUrl,
  imagePublicId,
}) {
  const user = await requireEditor();
  const ministry = await findMinistry(id);
  if (!ministry || ministry.deletedAt) throw notFound();

  try {
    await db.orm.ministries.where({ id }).update({
      imageUrl,
      imagePublicId,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "Ministry",
      entityId: id,
      summary: `Updated image for ministry "${ministry.name}".`,
    });
    return ministryToEntry({ ...ministry, imageUrl, imagePublicId });
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateMinistryImageData" });
    throw databaseError();
  }
}

export async function softDeleteMinistryData(id) {
  const user = await requireEditor();
  const ministry = await findMinistry(id);
  if (!ministry) throw notFound();
  if (ministry.deletedAt) throw conflict("Ministry is already deleted.");

  try {
    await db.orm.ministries
      .where({ id })
      .update({ deletedAt: new Date() });
    await appendAuditLog({
      userId: String(user.id),
      action: "DELETE",
      entity: "Ministry",
      entityId: id,
      summary: `Moved ministry "${ministry.name}" to recently deleted.`,
    });
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "softDeleteMinistryData" });
    throw databaseError();
  }
}
