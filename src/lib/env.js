import "server-only";

import { z } from "zod";

import { EnvValidationError } from "./errors";

const databaseUrl = z
  .string()
  .refine((value) => /^mongodb(\+srv)?:\/\//.test(value), "must be a MongoDB connection string")
  .refine(
    (value) => {
      try {
        return new URL(value).pathname.length > 1;
      } catch {
        return false;
      }
    },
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

let coreEnv;
let cloudinaryEnv;

export function getCoreEnv() {
  if (!coreEnv) coreEnv = parseCoreEnv();
  return coreEnv;
}

export function getCloudinaryEnv() {
  if (!cloudinaryEnv) cloudinaryEnv = parseCloudinaryEnv();
  return cloudinaryEnv;
}