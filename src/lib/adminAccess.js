import { cache } from 'react';

import { db } from '@/prisma/db';

const PAGE_SIZE = 5;
const ROLES = ['ADMIN', 'EDITOR'];

export const getAdminUsers = cache(async (filters) => {
  const { search = '', role = '', page = 1 } = filters;
  const safeRole = ROLES.includes(role) ? role : '';
  const query = String(search ?? '').trim();
  const pageNumber = Math.max(1, Number(page) || 1);

  const rows = await db.orm.users.all();

  let filtered = rows.filter((row) => {
    const needle = query.toLowerCase();
    const matchesSearch =
      !query ||
      (row.name ?? '').toLowerCase().includes(needle) ||
      row.email.toLowerCase().includes(needle) ||
      (row.username ?? '').toLowerCase().includes(needle);
    const matchesRole = !safeRole || row.role === safeRole;
    return matchesSearch && matchesRole;
  });

  const total = filtered.length;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(pageNumber, pageCount);

  const entries = filtered
    .slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    .map((row) => ({
      id: row.id,
      name: row.name ?? row.username ?? row.email,
      email: row.email,
      role: row.role,
      isActive: row.isActive,
      createdAt: row.createdAt,
    }));

  return {
    entries,
    total,
    totalCount: rows.length,
    pageCount,
    currentPage,
    role: safeRole,
    search: query,
  };
});

export const getAdminUserById = cache(async (id) => {
  const rows = await db.orm.users.all();
  const row = rows.find((r) => r.id === id);

  if (!row) return null;

  return {
    id: row.id,
    name: row.name ?? row.username ?? row.email,
    email: row.email,
    role: row.role,
    isActive: row.isActive,
    createdAt: row.createdAt,
  };
});
