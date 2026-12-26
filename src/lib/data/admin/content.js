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

function dto(value) {
  return { ...value, id: String(value.id) };
}

async function requireEditor() {
  const user = await requireRole("EDITOR", "ADMIN")();
  if (user?.denied) throw forbidden();
  return user;
}

async function resolveBookSlug(title, excludeId) {
  const base = generateSlug(title);
  if (!base) throw validationError("Unable to generate a book slug.");
  let slug = base;
  let index = 1;
  while (index <= 50) {
    let query = db.orm.books.where({ slug });
    if (excludeId) query = query.where(MongoFieldFilter.neq("id", excludeId));
    if (!(await query.first())) return slug;
    slug = slugSuffix(base, index);
    index += 1;
  }
  throw conflict("Unable to create a unique book slug.");
}

export async function getAdminBooks({
  search = "",
  tab = "all",
  status = "all",
  order = "default",
  page = 1,
  pageSize = 10,
} = {}) {
  await requireEditor();
  try {
    const records = (await db.orm.books.where({}).all()).filter(
      (book) => !book.deletedAt,
    );
    const visibility = tab !== "all" ? tab : status;
    const query = String(search ?? "").trim().toLowerCase();
    const filtered = records
      .filter(
        (book) =>
          visibility === "all" ||
          book.isVisible === (visibility === "visible"),
      )
      .filter(
        (book) =>
          !query ||
          book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          (book.description ?? "").toLowerCase().includes(query),
      )
      .sort((left, right) =>
        order === "title-asc"
          ? left.title.localeCompare(right.title)
          : left.sortOrder - right.sortOrder ||
            left.title.localeCompare(right.title),
      );
    const size = Math.min(Math.max(1, Number(pageSize) || 10), 100);
    const pageCount = Math.max(1, Math.ceil(filtered.length / size));
    const currentPage = Math.min(Math.max(1, Number(page) || 1), pageCount);
    return {
      entries: filtered
        .slice((currentPage - 1) * size, currentPage * size)
        .map(dto),
      total: filtered.length,
      pageCount,
      currentPage,
    };
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminBooks" });
    throw databaseError();
  }
}

export const getAdminBook = cache(async function getAdminBook(id) {
  await requireEditor();
  if (!isObjectIdString(id)) throw validationError("Invalid book id.");
  try {
    const book = await db.orm.books.where({ id }).first();
    return book && !book.deletedAt ? dto(book) : null;
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "getAdminBook" });
    throw databaseError();
  }
});

export async function createBookData(input) {
  const user = await requireEditor();
  const defaults = withDefaults({}, "book");
  try {
    const book = await db.orm.books.create({
      id: newId(),
      title: input.title,
      slug: await resolveBookSlug(input.title),
      author: input.author,
      price: input.price,
      currency: input.currency || "USD",
      coverImageUrl: input.coverImageUrl ?? null,
      description: input.description ?? null,
      purchaseUrl: input.purchaseUrl,
      sortOrder: input.sortOrder ?? defaults.sortOrder,
      isVisible: input.isVisible ?? defaults.isVisible,
      deletedAt: null,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "CREATE",
      entity: "Book",
      entityId: book.id,
      summary: `Created book "${book.title}".`,
    });
    return dto(book);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "createBookData" });
    throw databaseError();
  }
}

export async function updateBookData({ id, ...input }) {
  const user = await requireEditor();
  const book = await getAdminBook(id);
  if (!book) throw notFound();
  try {
    const slug =
      book.title !== input.title
        ? await resolveBookSlug(input.title, id)
        : book.slug;
    await db.orm.books.where({ id }).update({
      title: input.title,
      slug,
      author: input.author,
      price: input.price,
      currency: input.currency,
      coverImageUrl: input.coverImageUrl ?? book.coverImageUrl,
      description: input.description ?? null,
      purchaseUrl: input.purchaseUrl,
      sortOrder: input.sortOrder,
      isVisible: input.isVisible,
    });
    await appendAuditLog({
      userId: String(user.id),
      action: "UPDATE",
      entity: "Book",
      entityId: id,
      summary: `Updated book "${input.title}".`,
    });
    return getAdminBook(id);
  } catch (error) {
    if (error.name === "AppError") throw error;
    logServerError(error, { action: "updateBookData" });
    throw databaseError();
  }
}

export async function toggleBookVisibleData(id, isVisible) {
  const user = await requireEditor();
  const book = await getAdminBook(id);
  if (!book) throw notFound();
  await db.orm.books.where({ id }).update({ isVisible });
  await appendAuditLog({
    userId: String(user.id),
    action: "UPDATE",
    entity: "Book",
    entityId: id,
    summary: `${isVisible ? "Published" : "Hid"} book "${book.title}".`,
  });
  return { ...book, isVisible };
}

function sortRows(rows, order, nameKey) {
  return [...rows].sort((left, right) => {
    if (order === "name-asc") return left[nameKey].localeCompare(right[nameKey]);
    if (order === "name-desc") return right[nameKey].localeCompare(left[nameKey]);
    if (order === "newest") return right.createdAt - left.createdAt;
    return left.sortOrder - right.sortOrder ||
      left[nameKey].localeCompare(right[nameKey]);
  });
}

export async function getAdminTeam({
  tab = "leadership",
  search = "",
  order = "default",
  page = 1,
} = {}) {
  await requireEditor();
  const query = String(search ?? "").trim().toLowerCase();
  const testimonials = (await db.orm.testimonials.where({}).all()).filter(
    (row) => !row.deletedAt,
  );
  const team = (await db.orm.team_members.where({}).all()).filter(
    (row) => !row.deletedAt,
  );
  const pendingCount = testimonials.filter(
    (row) => row.status === "PENDING",
  ).length;
  const rows =
    tab === "testimonials"
      ? testimonials.filter(
          (row) =>
            !query ||
            row.authorName.toLowerCase().includes(query) ||
            row.quote.toLowerCase().includes(query),
        )
      : team.filter(
          (row) =>
            !query ||
            row.name.toLowerCase().includes(query) ||
            row.title.toLowerCase().includes(query) ||
            (row.bio ?? "").toLowerCase().includes(query),
        );
  const sorted = sortRows(
    rows,
    order,
    tab === "testimonials" ? "authorName" : "name",
  );
  const size = 10;
  const pageCount = Math.max(1, Math.ceil(sorted.length / size));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), pageCount);
  return {
    entries: sorted
      .slice((currentPage - 1) * size, currentPage * size)
      .map(dto),
    total: sorted.length,
    pageCount,
    currentPage,
    pendingCount,
    tab: tab === "testimonials" ? "testimonials" : "leadership",
  };
}

export const getAdminTeamMember = cache(
  async function getAdminTeamMember(id) {
    await requireEditor();
    if (!isObjectIdString(id)) throw validationError("Invalid profile id.");
    const member = await db.orm.team_members.where({ id }).first();
    return member && !member.deletedAt ? dto(member) : null;
  },
);

export async function createTeamMemberData(input) {
  const user = await requireEditor();
  const defaults = withDefaults({}, "teamMember");
  const member = await db.orm.team_members.create({
    id: newId(),
    name: input.name,
    title: input.title,
    bio: input.bio ?? null,
    photoUrl: input.photoUrl ?? null,
    sortOrder: input.sortOrder ?? defaults.sortOrder,
    isVisible: input.isVisible ?? defaults.isVisible,
    deletedAt: null,
  });
  await appendAuditLog({
    userId: String(user.id),
    action: "CREATE",
    entity: "TeamMember",
    entityId: member.id,
    summary: `Created team profile "${member.name}".`,
  });
  return dto(member);
}

export async function updateTeamMemberData({ id, ...input }) {
  const user = await requireEditor();
  const member = await getAdminTeamMember(id);
  if (!member) throw notFound();
  await db.orm.team_members.where({ id }).update({
    name: input.name,
    title: input.title,
    bio: input.bio ?? null,
    photoUrl: input.photoUrl ?? member.photoUrl,
    sortOrder: input.sortOrder,
    isVisible: input.isVisible,
  });
  await appendAuditLog({
    userId: String(user.id),
    action: "UPDATE",
    entity: "TeamMember",
    entityId: id,
    summary: `Updated team profile "${input.name}".`,
  });
  return getAdminTeamMember(id);
}

export async function getAdminTestimonials() {
  await requireEditor();
  const records = (await db.orm.testimonials.where({}).all())
    .filter((testimonial) => !testimonial.deletedAt)
    .sort(
      (left, right) =>
        left.sortOrder - right.sortOrder ||
        right.createdAt - left.createdAt,
    )
    .map(dto);
  return {
    pending: records.filter((record) => record.status === "PENDING"),
    published: records.filter((record) => record.status === "APPROVED"),
  };
}

export const getAdminTestimonial = cache(
  async function getAdminTestimonial(id) {
    await requireEditor();
    if (!isObjectIdString(id)) throw validationError("Invalid testimonial id.");
    const testimonial = await db.orm.testimonials.where({ id }).first();
    return testimonial && !testimonial.deletedAt ? dto(testimonial) : null;
  },
);

export async function updateTestimonialStatus(id, status) {
  const user = await requireEditor();
  const testimonial = await getAdminTestimonial(id);
  if (!testimonial) throw notFound();
  await db.orm.testimonials.where({ id }).update({ status });
  await appendAuditLog({
    userId: String(user.id),
    action: status === "APPROVED" ? "APPROVE" : "REJECT",
    entity: "Testimonial",
    entityId: id,
    summary: `${status === "APPROVED" ? "Approved" : "Hid"} testimonial from "${testimonial.authorName}".`,
  });
  return { ...testimonial, status };
}
