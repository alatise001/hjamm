import "server-only";

import { db } from '@/prisma/db';
import { isObjectIdString, newId, withDefaults, MAX_PAGE_SIZE } from '@/lib/defaults';
import { validationError, databaseError, notFound, conflict } from '@/lib/errors';
import { logServerError } from '@/lib/errors';
import { findUserByEmail, findUserById, hashPassword } from '@/lib/data/admin/auth';

const PAGE_SIZE = 20;

function clampLimit(limit) {
  const n = Number(limit) || PAGE_SIZE;
  return Math.min(Math.max(1, n), MAX_PAGE_SIZE);
}

export async function getAdminUsers({ search = '', role = '', page = 1, limit = PAGE_SIZE } = {}) {
  const safeRole = ['ADMIN', 'EDITOR'].includes(role) ? role : '';
  const query = String(search ?? '').trim();
  const pageNumber = Math.max(1, Number(page) || 1);
  const pageSize = clampLimit(limit);

  try {
    const all = await db.orm.users.findMany({});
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
  try {
    const all = await db.orm.users.findMany({});
    return all.filter((u) => u.role === 'ADMIN' && u.isActive).length;
  } catch (error) {
    logServerError(error, { action: 'countActiveAdmins' });
    throw databaseError();
  }
}
