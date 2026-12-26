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
  makeResetToken,
  createPasswordResetToken,
} from '@/lib/data/admin/auth';
import {
  countActiveAdmins,
  createAdminUser,
  deleteAdminUser,
  revokeUnusedResetTokens,
  updateAdminUser,
} from '@/lib/data/admin/access';
import { newId } from '@/lib/defaults';
import { isObjectIdString } from '@/lib/defaults';
import { forbidden, notFound, conflict, validationError, publicError, logServerError } from '@/lib/errors';
import { revalidatePath } from 'next/cache';
import { sendAuthEmail } from '@/lib/emailAuth';
import { sendBestEffortEmail } from '@/lib/transactionalEmail';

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

async function inviteUserInternal(previousState, formData) {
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
    await createAdminUser({
      id,
      email,
      name: parsed.name ?? null,
      passwordHash: placeholder,
      role: parsed.role,
      isActive: true,
    });
  } catch (error) {
    throw error;
  }

  // revoke older unused invites (none expected for new user, but safe)
  try {
    await revokeUnusedResetTokens(id);
  } catch (error) {
    logServerError(error, { action: 'revokeInviteTokens' });
  }

  const token = makeResetToken();
  await createPasswordResetToken({ userId: id, token, ttlMinutes: 48 * 60 });

  const env = getCoreEnv();
  const link = `${env.APP_URL}/admin/set-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`;
  let delivery = null;
  try {
    delivery = await sendAuthEmail({
      to: email,
      link,
      label: 'dashboard invitation',
    });
  } catch (error) {
    logServerError(error, { action: 'sendInviteEmail' });
  }

  try {
    await appendAuditLog({
      userId: actor.id,
      action: 'INVITE_USER',
      entity: 'User',
      entityId: id,
      summary: `Invited ${email} as ${parsed.role}.`,
    });
  } catch (error) {
    logServerError(error, { action: 'inviteUserAudit' });
  }

  revalidatePath('/admin/access');

  return {
    ok: true,
    message:
      delivery?.mode === 'resend'
        ? 'Invitation created and email sent.'
        : delivery?.mode === 'dev-console'
          ? 'Invitation created. The development link was printed to the server terminal.'
          : 'Invitation created, but email delivery failed. Copy the link below.',
    link,
    delivered: Boolean(delivery?.delivered),
  };
}

async function updateDashboardUserInternal(previousState, formData) {
  void previousState;
  const actor = await requireRole('ADMIN')();
  if (actor?.denied) throw forbidden();

  const parsed = parseOrThrow(
    updateSchema,
    {
      id: formData.get('id') || formData.get('userId'),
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
    await updateAdminUser({ id: parsed.id, data: updateData });
  } catch (error) {
    throw error;
  }

  if (deactivated) {
    try {
      await revokeUnusedResetTokens(parsed.id);
    } catch (error) {
      logServerError(error, { action: 'revokeDeactivatedUserTokens' });
    }
  }

  // double-check last admin
  if (demotingOrDeactivating) {
    const after = await countActiveAdmins();
    if (after === 0) {
      // revert
      await updateAdminUser({
        id: parsed.id,
        data: {
          role: target.role,
          isActive: target.isActive,
          tokenVersion: target.tokenVersion ?? 0,
        },
      });
      throw conflict('Cannot remove or demote the last active admin.');
    }
  }

  if (roleChanged || deactivated || parsed.isActive === true) {
    await sendBestEffortEmail({
      to: target.email,
      subject: 'Your HJAMM dashboard access changed',
      heading: 'Dashboard access updated',
      body: [
        `Role: ${nextRole}`,
        `Account status: ${nextActive ? 'Active' : 'Inactive'}`,
        '',
        nextActive
          ? 'Your dashboard access has been updated.'
          : 'Your dashboard access has been disabled.',
      ].join('\n'),
      label: 'account-access-change',
    });
  }

  try {
    await appendAuditLog({
      userId: actor.id,
      action: 'UPDATE_USER',
      entity: 'User',
      entityId: parsed.id,
      summary: `Updated user ${target.email}.`,
    });
  } catch (error) {
    logServerError(error, { action: 'updateUserAudit' });
  }

  revalidatePath('/admin/access');
  return { ok: true, message: 'User updated.' };
}

export async function inviteUser(previousState, formData) {
  try {
    return await inviteUserInternal(previousState, formData);
  } catch (error) {
    return publicError(error);
  }
}

export async function updateDashboardUser(previousState, formData) {
  try {
    return await updateDashboardUserInternal(previousState, formData);
  } catch (error) {
    return publicError(error);
  }
}

export async function removeDashboardUser(previousState, formData) {
  void previousState;
  try {
    const actor = await requireRole('ADMIN')();
    if (actor?.denied) throw forbidden();
    const id = formData.get('id');
    if (!isObjectIdString(id)) throw validationError('Invalid user id.');
    if (String(actor.id) === id) {
      throw conflict('You cannot remove your own active account.');
    }

    const target = await findUserById(id);
    if (!target) throw notFound();
    if (target.role === 'ADMIN' && target.isActive) {
      const activeAdmins = await countActiveAdmins();
      if (activeAdmins <= 1) {
        throw conflict('Cannot remove the last active admin.');
      }
    }

    await revokeUnusedResetTokens(id);
    await deleteAdminUser(id);
    await sendBestEffortEmail({
      to: target.email,
      subject: 'Your HJAMM dashboard access was removed',
      heading: 'Dashboard access removed',
      body: 'Your HJAMM dashboard user account has been removed. If you believe this was an error, contact a ministry administrator.',
      label: 'account-removal',
    });
    await appendAuditLog({
      userId: actor.id,
      action: 'REMOVE_USER',
      entity: 'User',
      entityId: id,
      summary: `Removed dashboard user ${target.email}.`,
    }).catch((error) => {
      logServerError(error, { action: 'removeUserAudit' });
    });
    revalidatePath('/admin/access');
    return { ok: true, message: 'User removed.' };
  } catch (error) {
    return publicError(error);
  }
}
