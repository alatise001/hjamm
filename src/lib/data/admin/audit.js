import "server-only";

import { db } from "@/prisma/db";
import { newId, isObjectIdString } from "@/lib/defaults";
import { databaseError, logServerError, validationError } from "@/lib/errors";

export async function appendAuditLog({ userId, action, entity, entityId = null, summary = null }) {
  if (!isObjectIdString(userId)) throw validationError("Invalid user.");
  if (typeof action !== "string" || !action) throw validationError("Invalid audit action.");
  if (typeof entity !== "string" || !entity) throw validationError("Invalid audit entity.");

  try {
    await db.orm.audit_logs.create({
      id: newId(),
      action,
      entity,
      entityId: entityId ? String(entityId) : null,
      summary: summary ? String(summary).slice(0, 500) : null,
      userId,
    });
  } catch (error) {
    logServerError(error, { audit: true });
    throw databaseError();
  }
}