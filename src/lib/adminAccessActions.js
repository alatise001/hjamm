'use server';

import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

import { requireRole } from '@/lib/auth';
import { getCoreEnv } from '@/lib/env';
import { parseOrThrow, objectIdString } from '@/lib/validation';
import { appendAuditLog } from '@/lib/data/admin/audit';
import {
  findUserByEmail,
  findUserById,
  hashPassword,
  makeResetToken,
  hashResetToken,
  createPasswordResetToken,
  updatePassword,
} from '@/lib/data/admin/auth';
import { getAdminUserById, countActiveAdmins } from '@/lib/data/admin/access';
import { newId } from '@/lib/defaults';
import { isObjectIdString } from '@/lib/defaults';
import { unauthorized, forbidden, notFound, conflict, validationError, publicError } from '@/lib/errors';
import { revalidatePath } from 'next/cache';

const inviteSchema = z.object({
  email: z.string().trim().email(),
  name: z.string().trim().min(1).max(120).optional(),
  role: z.enum(['ADMIN', 'EDITOR']),
});

const updateSchema = z.object({
  id: objectIdString,
  role: z.enum(['ADMIN', 'EDITOR']).optional(),
  isActive: z.boolean().optional(),
});

export async function inviteUser(previousState, formData) {
  void previousState;
  const actor = await requireRole('ADMIN')();
  if (actor?.denied) throw forbidden();

  const parsed = parseOrThrow(
    inviteSchema,
    {
      email: formData.get('email'),
      name: formData.get('name') || undefined,
      role: formData.get('role'),
    },
    'Invalid invite details.'
  );

  const email = parsed.email.toLowerCase();

  const existing = await findUserByEmail(email);
  if (existing) throw conflict('A user with that email already exists.');

  const placeholder = await bcrypt.hash(randomBytes(32).toString('hex'), 12);

  const id = newId();
  try {
    await (await import('@/prisma/db')).db.orm.users.create({
      id,
      email,
      name: parsed.name ?? null,
      username: null,
      passwordHash: placeholder,
      role: parsed.role,
      isActive: true,
      tokenVersion: 0,
    });
  } catch (error) {
    throw publicError(error, 'Could not create user.');
  }

  // revoke older unused invites (none expected for new user, but safe)
  try {
    await (await import('@/prisma/db')).db.orm.password_reset_tokens
      .where({ userId: id, usedAt: null })
      .update({ data: { usedAt: new Date() } });
  } catch {
    // ignore
  }

  const token = makeResetToken();
  await createPasswordResetToken({ userId: id, token, ttlMinutes: 48 * 60 });

  const env = getCoreEnv();
  const link = `${env.APP_URL}/admin/set-password?token=${token}&userId=${id}`;

  try {
    await appendAuditLog({
      userId: actor.id,
      action: 'INVITE_USER',
      entity: 'User',
      entityId: id,
      summary: `Invited ${email} as ${parsed.role}.`,
    });
  } catch {
    // audit failure does not roll back
  }

  revalidatePath('/admin/access');

  return { ok: true, message: 'Invite created.', link };
}

export async function updateDashboardUser(previousState, formData) {
  void previousState;
  const actor = await requireRole('ADMIN')();
  if (actor?.denied) throw forbidden();

  const parsed = parseOrThrow(
    updateSchema,
    {
      id: formData.get('id'),
      role: formData.get('role') || undefined,
      isActive: formData.get('isActive') === 'true' ? true : formData.get('isActive') === 'false' ? false : undefined,
    },
    'Invalid update.'
  );

  if (!isObjectIdString(parsed.id)) throw validationError('Invalid user id.');

  const target = await findUserById(parsed.id);
  if (!target) throw notFound();

  const nextRole = parsed.role ?? target.role;
  const nextActive = parsed.isActive ?? target.isActive;

  const demotingOrDeactivating =
    (target.role === 'ADMIN' && (nextRole !== 'ADMIN' || !nextActive));

  if (demotingOrDeactivating) {
    const activeAdmins = await countActiveAdmins();
    if (activeAdmins <= 1) throw conflict('Cannot remove or demote the last active admin.');
  }

  const updateData = {};
  if (parsed.role !== undefined) updateData.role = parsed.role;
  if (parsed.isActive !== undefined) updateData.isActive = parsed.isActive;

  const roleChanged = parsed.role !== undefined && parsed.role !== target.role;
  const deactivated = parsed.isActive === false && target.isActive === true;

  if (roleChanged || deactivated) {
    updateData.tokenVersion = (target.tokenVersion ?? 0) + 1;
  }

  try {
    await (await import('@/prisma/db')).db.orm.users.where({ id: parsed.id }).update({
      data: updateData,
    });
  } catch (error) {
    throw publicError(error, 'Could not update user.');
  }

  if (deactivated) {
    try {
      await (await import('@/prisma/db')).db.orm.password_reset_tokens
        .where({ userId: parsed.id, usedAt: null })
        .update({ data: { usedAt: new Date() } });
    } catch {
      // ignore
    }
  }

  // double-check last admin
  if (demotingOrDeactivating) {
    const after = await countActiveAdmins();
    if (after === 0) {
      // revert
      await (await import('@/prisma/db')).db.orm.users.where({ id: parsed.id }).update({
        data: { role: target.role, isActive: target.isActive, tokenVersion: target.tokenVersion ?? 0 },
      });
      throw conflict('Cannot remove or demote the last active admin.');
    }
  }

  try {
    await appendAuditLog({
      userId: actor.id,
      action: 'UPDATE_USER',
      entity: 'User',
      entityId: parsed.id,
      summary: `Updated user ${target.email}.`,
    });
  } catch {
    // ignore
  }

  revalidatePath('/admin/access');
  return { ok: true, message: 'User updated.' };
}
