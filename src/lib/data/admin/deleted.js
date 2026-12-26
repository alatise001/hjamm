import "server-only";

import { createHash } from "node:crypto";

import { db } from "@/prisma/db";
import { requireRole } from "@/lib/auth";
import { isObjectIdString } from "@/lib/defaults";
import { appendAuditLog } from "@/lib/data/admin/audit";
import { getCloudinaryEnv } from "@/lib/env";
import {
  databaseError,
  forbidden,
  logServerError,
  notFound,
  validationError,
} from "@/lib/errors";

const RECOVERY_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const REGISTRY = [
  {
    collection: "events",
    contentType: "Event",
    module: "Events",
    typeLabel: "Event",
    titleField: "title",
    query: () => db.orm.events,
    restore: { status: "DRAFT", publishedAt: null },
    publicIdField: "bannerPublicId",
  },
  {
    collection: "ministries",
    contentType: "Ministry",
    module: "Ministries",
    typeLabel: "Ministry",
    titleField: "name",
    query: () => db.orm.ministries,
    restore: { isVisible: false },
    publicIdField: "imagePublicId",
  },
  {
    collection: "gallery_collections",
    contentType: "Gallery",
    module: "Gallery",
    typeLabel: "Gallery collection",
    titleField: "title",
    query: () => db.orm.gallery_collections,
    restore: { isPublished: false },
  },
  {
    collection: "gallery_photos",
    contentType: "Gallery photo",
    module: "Gallery",
    typeLabel: "Gallery photo",
    titleField: "caption",
    query: () => db.orm.gallery_photos,
    restore: { status: "PENDING" },
  },
  {
    collection: "books",
    contentType: "Book",
    module: "Books",
    typeLabel: "Book",
    titleField: "title",
    query: () => db.orm.books,
    restore: { isVisible: false },
  },
  {
    collection: "team_members",
    contentType: "Team member",
    module: "Team and testimonials",
    typeLabel: "Team member",
    titleField: "name",
    query: () => db.orm.team_members,
    restore: { isVisible: false },
  },
  {
    collection: "testimonials",
    contentType: "Testimonial",
    module: "Testimonials",
    typeLabel: "Testimonial",
    titleField: "authorName",
    query: () => db.orm.testimonials,
    restore: { status: "PENDING" },
  },
];

async function requireAdmin() {
  const user = await requireRole("ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

function daysRemaining(deletedAt) {
  const elapsedDays = Math.ceil(
    Math.max(0, Date.now() - new Date(deletedAt).getTime()) / DAY_MS,
  );
  const remaining = RECOVERY_DAYS - elapsedDays;
  return remaining > 0 ? `${remaining} days` : "Expired";
}

function itemDto(record, config) {
  return {
    id: `${config.collection}:${record.id}`,
    recordId: String(record.id),
    collection: config.collection,
    title:
      record[config.titleField] ||
      `${config.typeLabel} ${String(record.id).slice(-6)}`,
    module: config.module,
    contentType: config.contentType,
    typeLabel: config.typeLabel,
    deletedAt: record.deletedAt ? new Date(record.deletedAt) : null,
    timeRemaining: record.deletedAt ? daysRemaining(record.deletedAt) : "",
    status:
      record.status ||
      (record.isVisible === true || record.isPublished === true
        ? "PUBLISHED"
        : "DRAFT"),
  };
}

async function loadDeletedItems() {
  const groups = await Promise.all(
    REGISTRY.map(async (config) => {
      const records = await config.query().all();
      return records
        .filter((record) => record.deletedAt)
        .map((record) => itemDto(record, config));
    }),
  );
  return groups
    .flat()
    .sort((left, right) => right.deletedAt - left.deletedAt);
}

function configForCollection(collection) {
  const config = REGISTRY.find((entry) => entry.collection === collection);
  if (!config) throw validationError("Invalid deleted content type.");
  return config;
}

function configAndId(id) {
  if (typeof id !== "string") throw validationError("Invalid deleted item id.");
  let decoded = id;
  for (let index = 0; index < 2; index += 1) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      break;
    }
  }
  const normalized = decoded.includes("~")
    ? decoded.replace("~", ":")
    : decoded;
  const [collection, recordId] = normalized.split(":", 2);
  if (!isObjectIdString(recordId)) {
    throw validationError("Invalid deleted item id.");
  }
  return { config: configForCollection(collection), recordId };
}

export async function getDeletedRecords({
  search = "",
  type = "",
  page = 1,
} = {}) {
  await requireAdmin();
  try {
    const query = String(search ?? "").trim().toLowerCase();
    const records = (await loadDeletedItems()).filter(
      (record) =>
        (!query || record.title.toLowerCase().includes(query)) &&
        (!type || record.contentType === type),
    );
    const pageSize = 10;
    const pageCount = Math.max(1, Math.ceil(records.length / pageSize));
    const currentPage = Math.min(Math.max(1, Number(page) || 1), pageCount);
    return {
      entries: records.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize,
      ),
      total: records.length,
      pageCount,
      currentPage,
    };
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getDeletedRecords" });
    throw databaseError();
  }
}

export async function getDeletedItem(id) {
  await requireAdmin();
  const { config, recordId } = configAndId(id);
  try {
    const record = await config.query().where({ id: recordId }).first();
    return record?.deletedAt ? itemDto(record, config) : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getDeletedItem" });
    throw databaseError();
  }
}

export async function getRestorableItem(id) {
  await requireAdmin();
  const { config, recordId } = configAndId(id);
  try {
    const record = await config.query().where({ id: recordId }).first();
    return record ? itemDto(record, config) : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getRestorableItem" });
    throw databaseError();
  }
}

export async function restoreDeletedRecord(id) {
  const user = await requireAdmin();
  const item = await getDeletedItem(id);
  if (!item) throw notFound();
  if (item.timeRemaining === "Expired") {
    throw validationError("This item is past the 30-day recovery window.");
  }
  const { config, recordId } = configAndId(id);
  try {
    const restoreStatus = {
      deletedAt: null,
      ...config.restore,
    };
    await config.query().where({ id: recordId }).update(restoreStatus);
    await appendAuditLog({
      userId: String(user.id),
      action: "RESTORE",
      entity: config.contentType,
      entityId: recordId,
      summary: `Restored "${item.title}" from recently deleted.`,
    });
    return { ...item, status: Object.values(config.restore)[0] || "Restored" };
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "restoreDeletedRecord" });
    throw databaseError();
  }
}

function cloudinarySignature(params, secret) {
  return createHash("sha1")
    .update(
      Object.keys(params)
        .sort()
        .map((key) => `${key}=${params[key]}`)
        .join("&") + secret,
    )
    .digest("hex");
}

async function destroyCloudinaryAsset(publicId) {
  const env = getCloudinaryEnv();
  const timestamp = Math.floor(Date.now() / 1000);
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/image/destroy`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        public_id: publicId,
        timestamp,
        signature: cloudinarySignature(
          { public_id: publicId, timestamp },
          env.CLOUDINARY_API_SECRET,
        ),
        api_key: env.CLOUDINARY_API_KEY,
      }),
    },
  );
  if (!response.ok) throw databaseError();
}

export async function purgeExpiredDeletedRecords({ auditUserId = null } = {}) {
  const records = await loadDeletedItems();
  const expired = records.filter(
    (record) =>
      Date.now() - record.deletedAt.getTime() >= RECOVERY_DAYS * DAY_MS,
  );
  let purged = 0;
  for (const item of expired) {
    const { config, recordId } = configAndId(item.id);
    const record = await config.query().where({ id: recordId }).first();
    if (!record?.deletedAt) continue;
    if (config.publicIdField && record[config.publicIdField]) {
      await destroyCloudinaryAsset(record[config.publicIdField]);
    }
    await config.query().where({ id: recordId }).delete();
    if (auditUserId) {
      await appendAuditLog({
        userId: auditUserId,
        action: "PURGE",
        entity: config.contentType,
        entityId: recordId,
        summary: `Permanently purged "${item.title}" after 30 days.`,
      });
    }
    purged += 1;
  }
  return { purged };
}
