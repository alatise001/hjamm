import "server-only";

import { cache } from "react";

import { db } from "@/prisma/db";
import { requireRole } from "@/lib/auth";
import { newId } from "@/lib/defaults";
import { appendAuditLog } from "@/lib/data/admin/audit";
import {
  databaseError,
  forbidden,
  logServerError,
} from "@/lib/errors";

function dto(settings) {
  return settings ? { ...settings, id: String(settings.id) } : settings;
}

async function requireAdmin() {
  const user = await requireRole("ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

export const getAdminSettings = cache(async function getAdminSettings() {
  await requireAdmin();
  try {
    const settings = await db.orm.site_settings.where({ key: "main" }).first();
    return dto(settings);
  } catch (error) {
    logServerError(error, { action: "getAdminSettings" });
    throw databaseError();
  }
});

export async function saveAdminSettings(input) {
  const user = await requireAdmin();
  try {
    const existing = await db.orm.site_settings
      .where({ key: "main" })
      .first();
    if (existing) {
      await db.orm.site_settings.where({ key: "main" }).update(input);
    } else {
      await db.orm.site_settings.create({
        id: newId(),
        key: "main",
        ...input,
      });
    }
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "SiteSettings",
      entityId: "main",
      summary: "Updated public site settings.",
    });
    return dto(
      await db.orm.site_settings.where({ key: "main" }).first(),
    );
  } catch (error) {
    logServerError(error, { action: "saveAdminSettings" });
    throw databaseError();
  }
}
