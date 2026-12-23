import "server-only";

import { db } from "@/prisma/db";
import { databaseError, logServerError } from "@/lib/errors";

export async function checkDatabase() {
  try {
    await db.orm.users.where({}).first();
    return { ok: true };
  } catch (error) {
    logServerError(error, { check: "database" });
    throw databaseError();
  }
}