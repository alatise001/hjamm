import "server-only";

import { db } from '@/prisma/db';
import { requireRole } from '@/lib/auth';
import { isObjectIdString, MAX_PAGE_SIZE } from '@/lib/defaults';
import { validationError, databaseError, forbidden } from '@/lib/errors';
import { logServerError } from '@/lib/errors';

const PAGE_SIZE = 20;

function clampLimit(limit) {
  const n = Number(limit) || PAGE_SIZE;
  return Math.min(Math.max(1, n), MAX_PAGE_SIZE);
}

async function requireAdmin() {
  const user = await requireRole('ADMIN')();
  if (user?.denied) throw forbidden();
  return user;
}

export async function getAdminUsers({ search = '', role = '', page = 1, limit = PAGE_SIZE } = {}) {
  await requireAdmin();
  const safeRole = ['ADMIN', 'EDITOR'].includes(role) ? role : '';
  const query = String(search ?? '').trim();
  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = clampLimit(limit);

  try {
    const all = await db.orm.users.all();
    let filtered = all.filter((row) => {
      const needle = query.toLowerCase();
      const matchesSearch =
        !query ||
        (row.name ?? '').toLowerCase().includes(needle) ||
        (row.email ?? '').toLowerCase().includes(needle) ||
        (row.username ?? '').toLowerCase().includes(needle);
      const matchesRole = !safeRole || row.role === safeRole;
      return matchesSearch && matchesRole;
    });

    filtered.sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));

    const total = filtered.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(pageNumber, pageCount);

    const entries = filtered
      .slice((currentPage - 1) * pageSize, currentPage * pageSize)
      .map((row) => ({
        id: String(row.id),
        name: row.name ?? row.username ?? row.email,
        email: row.email,
        role: row.role,
        isActive: row.isActive,
        createdAt: row.createdAt,
      }));

    return {
      entries,
      total,
      totalCount: all.length,
      pageCount,
      currentPage,
      role: safeRole,
      search: query,
    };
  } catch (error) {
    logServerError(error, { action: 'getAdminUsers' });
    throw databaseError();
  }
}

export async function getAdminUserById(id) {
  await requireAdmin();
  if (!isObjectIdString(id)) throw validationError('Invalid user id.');
  try {
    const row = await db.orm.users.where({ id }).first();
    if (!row) return null;
    return {
      id: String(row.id),
      name: row.name ?? row.username ?? row.email,
      email: row.email,
      role: row.role,
      isActive: row.isActive,
      createdAt: row.createdAt,
    };
  } catch (error) {
    logServerError(error, { action: 'getAdminUserById' });
    throw databaseError();
  }
}

export async function countActiveAdmins() {
  await requireAdmin();
  try {
    const all = await db.orm.users.all();
    return all.filter((u) => u.role === 'ADMIN' && u.isActive).length;
  } catch (error) {
    logServerError(error, { action: 'countActiveAdmins' });
    throw databaseError();
  }
}

export async function createAdminUser({ id, ...data }) {
  await requireAdmin();
  if (!isObjectIdString(id)) throw validationError('Invalid user id.');
  try {
    return await db.orm.users.create({
      id,
      ...data,
      username: null,
      tokenVersion: 0,
      lastLoginAt: null,
    });
  } catch (error) {
    logServerError(error, { action: 'createAdminUser' });
    throw databaseError();
  }
}

export async function updateAdminUser({ id, data }) {
  await requireAdmin();
  if (!isObjectIdString(id)) throw validationError('Invalid user id.');
  try {
    await db.orm.users.where({ id }).update(data);
  } catch (error) {
    logServerError(error, { action: 'updateAdminUser' });
    throw databaseError();
  }
}

export async function revokeUnusedResetTokens(userId) {
  await requireAdmin();
  if (!isObjectIdString(userId)) throw validationError('Invalid user id.');
  try {
    await db.orm.password_reset_tokens
      .where({ userId, usedAt: null })
      .update({ usedAt: new Date() });
  } catch (error) {
    logServerError(error, { action: 'revokeUnusedResetTokens' });
    throw databaseError();
  }
}

export async function deleteAdminUser(id) {
  await requireAdmin();
  if (!isObjectIdString(id)) throw validationError('Invalid user id.');
  try {
    const [prayers, applications, registrations, tokens] = await Promise.all([
      db.orm.prayer_requests.where({ handledById: id }).all(),
      db.orm.volunteer_applications.where({ handledById: id }).all(),
      db.orm.event_registrations.where({ handledById: id }).all(),
      db.orm.password_reset_tokens.where({ userId: id }).all(),
    ]);

    for (const record of prayers) {
      await db.orm.prayer_requests
        .where({ id: String(record.id) })
        .update({ handledById: null });
    }
    for (const record of applications) {
      await db.orm.volunteer_applications
        .where({ id: String(record.id) })
        .update({ handledById: null });
    }
    for (const record of registrations) {
      await db.orm.event_registrations
        .where({ id: String(record.id) })
        .update({ handledById: null });
    }
    for (const token of tokens) {
      await db.orm.password_reset_tokens
        .where({ id: String(token.id) })
        .delete();
    }

    await db.orm.users.where({ id }).delete();
  } catch (error) {
    logServerError(error, { action: 'deleteAdminUser' });
    throw databaseError();
  }
}
