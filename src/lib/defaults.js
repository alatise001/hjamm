import { randomBytes } from "node:crypto";

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

export function newId() {
  return randomBytes(12).toString("hex");
}

export function isObjectIdString(value) {
  return typeof value === "string" && OBJECT_ID_PATTERN.test(value);
}

export function normalizeId(value) {
  if (value === null || value === undefined) return null;
  return String(value);
}

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export const DEFAULTS = {
  user: { isActive: true },
  event: { status: "DRAFT", currency: "NGN" },
  ministry: { sortOrder: 0, isVisible: true },
  volunteerApplication: { status: "NEW" },
  prayerLine: { isActive: true, sortOrder: 0 },
  scheduleEntry: { isActive: true, sortOrder: 0 },
  prayerRequest: { status: "NEW", isUrgent: false },
  galleryCollection: { sortOrder: 0, isPublished: false },
  galleryPhoto: { sortOrder: 0 },
  book: { sortOrder: 0, isVisible: true },
  teamMember: { sortOrder: 0, isVisible: true },
  testimonial: { status: "PENDING" },
  siteSettings: { announcementActive: false },
};

export function withDefaults(values, group) {
  const base = DEFAULTS[group];
  if (!base) return { ...values };

  const result = { ...values };
  for (const [key, value] of Object.entries(base)) {
    if (result[key] === undefined) result[key] = value;
  }

  return result;
}

export function generateSlug(title) {
  if (typeof title !== "string" || !title.trim()) return null;
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function slugSuffix(slug, index) {
  return `${slug}-${index}`;
}
