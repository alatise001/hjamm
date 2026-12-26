import "server-only";

import { z } from "zod";

import { EnvValidationError } from "./errors";

function databaseNameFromMongoUrl(value) {
  const match = value.match(
    /^mongodb(?:\+srv)?:\/\/(?:[^@/]+@)?[^/?]+\/([^?/]*)/,
  );
  return match?.[1] ? decodeURIComponent(match[1]) : "";
}

const databaseUrl = z
  .string()
  .refine((value) => /^mongodb(\+srv)?:\/\//.test(value), "must be a MongoDB connection string")
  .refine(
    (value) => Boolean(databaseNameFromMongoUrl(value)),
    "must include a database name",
  );

const coreSchema = z.object({
  DATABASE_URL: databaseUrl,
  JWT_SECRET: z.string().refine((value) => Buffer.byteLength(value, "utf8") >= 32, "must be at least 32 bytes"),
  APP_URL: z.url().transform((value) => value.replace(/\/+$/, "")),
  NODE_ENV: z.enum(["development", "test", "production"]),
});

const cloudinarySchema = z.object({
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
});

const resendSchema = z.object({
  RESEND_API_KEY: z.string().min(1),
  RESEND_FROM_EMAIL: z.email(),
  RESEND_FROM_NAME: z.string().min(1).max(80).default("HJAMM"),
});

function parse(schema, env, group) {
  const result = schema.safeParse(env);
  if (!result.success) {
    const issues = result.error.issues.map((issue) => issue.path.join(".") || "(root)");
    throw new EnvValidationError(group, issues);
  }

  return result.data;
}

export function parseCoreEnv(env = process.env) {
  return parse(coreSchema, env, "core");
}

export function parseCloudinaryEnv(env = process.env) {
  return parse(cloudinarySchema, env, "Cloudinary");
}

export function parseResendEnv(env = process.env) {
  return parse(resendSchema, env, "Resend");
}

let coreEnv;
let cloudinaryEnv;
let resendEnv;

export function getCoreEnv() {
  if (!coreEnv) coreEnv = parseCoreEnv();
  return coreEnv;
}

export function getCloudinaryEnv() {
  if (!cloudinaryEnv) cloudinaryEnv = parseCloudinaryEnv();
  return cloudinaryEnv;
}

export function getResendEnv() {
  if (!resendEnv) resendEnv = parseResendEnv();
  return resendEnv;
}

export function getCronSecret() {
  const secret = process.env.CRON_SECRET;
  if (typeof secret !== "string" || secret.length < 32) {
    throw new EnvValidationError("cron", ["CRON_SECRET"]);
  }
  return secret;
}