import "server-only";

import { headers } from "next/headers";
import { createHash } from "node:crypto";

import { db } from "@/prisma/db";
import { newId } from "@/lib/defaults";
import {
  incrementRateLimit,
} from "@/lib/data/admin/auth";
import {
  databaseError,
  logServerError,
  rateLimited,
} from "@/lib/errors";

async function submissionIdentifier(email) {
  const headerList = await headers();
  const forwarded = headerList.get("x-forwarded-for");
  const ip = forwarded
    ? forwarded.split(",")[0].trim()
    : headerList.get("x-real-ip") || "unknown";
  const emailHash = createHash("sha256")
    .update(email.toLowerCase())
    .digest("hex")
    .slice(0, 32);
  return `prayer:${ip}:${emailHash}`;
}

export async function createPrayerRequestData({
  name,
  email,
  message,
  isUrgent,
}) {
  const identifier = await submissionIdentifier(email || name || "anonymous");
  const rate = await incrementRateLimit({
    identifier,
    windowSeconds: 15 * 60,
  });
  if (rate.count > 5) throw rateLimited();

  try {
    return await db.orm.prayer_requests.create({
      id: newId(),
      name: name || "Anonymous",
      email: email || "",
      message,
      isUrgent,
      status: "NEW",
      handledAt: null,
      handledById: null,
    });
  } catch (error) {
    logServerError(error, { action: "createPrayerRequestData" });
    throw databaseError();
  }
}
