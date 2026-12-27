import "server-only";

import { cache } from "react";

import { db } from "@/prisma/db";
import {
  databaseError,
  logServerError,
  validationError,
} from "@/lib/errors";

export const getPublicBooks = cache(async function getPublicBooks() {
  try {
    return (await db.orm.books.where({}).all())
      .filter((book) => book.isVisible && !book.deletedAt)
      .sort(
        (left, right) =>
          left.sortOrder - right.sortOrder ||
          left.title.localeCompare(right.title),
      )
      .map((book) => ({ ...book, id: String(book.id) }));
  } catch (error) {
    logServerError(error, { action: "getPublicBooks" });
    throw databaseError();
  }
});

export const getPublicBook = cache(async function getPublicBook(slug) {
  if (typeof slug !== "string" || !slug) {
    throw validationError("Invalid book slug.");
  }
  try {
    const book = await db.orm.books.where({ slug }).first();
    return book && book.isVisible && !book.deletedAt
      ? { ...book, id: String(book.id) }
      : null;
  } catch (error) {
    logServerError(error, { action: "getPublicBook" });
    throw databaseError();
  }
});

export const getPublicTeam = cache(async function getPublicTeam() {
  try {
    return (await db.orm.team_members.where({}).all())
      .filter((member) => member.isVisible && !member.deletedAt)
      .sort(
        (left, right) =>
          left.sortOrder - right.sortOrder ||
          left.name.localeCompare(right.name),
      )
      .map((member) => ({ ...member, id: String(member.id) }));
  } catch (error) {
    logServerError(error, { action: "getPublicTeam" });
    throw databaseError();
  }
});

export const getPublicTestimonials = cache(
  async function getPublicTestimonials() {
    try {
      return (await db.orm.testimonials.where({}).all())
        .filter(
          (testimonial) =>
            testimonial.status === "APPROVED" && !testimonial.deletedAt,
        )
        .sort(
          (left, right) =>
            left.sortOrder - right.sortOrder ||
            right.createdAt - left.createdAt,
        )
        .map((testimonial) => ({
          ...testimonial,
          id: String(testimonial.id),
        }));
    } catch (error) {
      logServerError(error, { action: "getPublicTestimonials" });
      throw databaseError();
    }
  },
);
