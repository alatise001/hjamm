import { z } from "zod";

import { isObjectIdString } from "./defaults";
import { validationError } from "./errors";

export const objectIdString = z.string().refine(isObjectIdString, "Invalid id");

export const idParamSchema = z.object({ id: objectIdString });

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export function parseOrThrow(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) throw validationError("Invalid input.");
  return result.data;
}

export function readPagination(searchParams) {
  const params = searchParams instanceof URLSearchParams ? searchParams : new URLSearchParams(searchParams);

  return parseOrThrow(paginationSchema, {
    page: params.get("page") || undefined,
    limit: params.get("limit") || undefined,
  });
}