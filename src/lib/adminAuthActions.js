'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { z } from 'zod';

import { requireUser, setSessionCookie, clearSessionCookie } from '@/lib/auth';
import {
  findUserByEmail,
  hashPassword,
  verifyPassword,
  makeResetToken,
  createPasswordResetToken,
  consumePasswordResetToken,
  updatePassword,
  incrementRateLimit,
  recordSignIn,
} from '@/lib/data/admin/auth';
import { appendAuditLog } from '@/lib/data/admin/audit';
import { sendAuthEmail } from '@/lib/emailAuth';
import { sendBestEffortEmail } from '@/lib/transactionalEmail';
import { getCoreEnv } from '@/lib/env';
import { publicError, logServerError } from '@/lib/errors';
import { parseOrThrow } from '@/lib/validation';

const SIGN_IN_MAX = 5;
const SIGN_IN_WINDOW_SECONDS = 300;
const RESET_MAX = 3;
const RESET_WINDOW_SECONDS = 300;

async function ipIdentifier() {
  const headerList = await headers();
  const forwarded = headerList.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : headerList.get('x-real-ip') || 'unknown';
  return `ip:${ip}`;
}

function emailIdentifier(email) {
  return `email:${email.toLowerCase()}`;
}

async function audit({ userId, action, entity, entityId, summary }) {
  try {
    await appendAuditLog({ userId, action, entity, entityId, summary });
  } catch (error) {
    logServerError(error, { audit: true, action, entity });
  }
}

const signInSchema = z.object({
  email: z.string().email('Invalid email.'),
  password: z.string().min(1, 'Password is required.'),
});

export async function signIn(previousState, formData) {
  const email = formData.get('email');
  const password = formData.get('password');

  let parsed;
  try {
    parsed = parseOrThrow(signInSchema, { email, password });
  } catch (error) {
    return publicError(error);
  }

  const identifier = `${await ipIdentifier()}:${emailIdentifier(parsed.email)}`;
  let rate;
  try {
    rate = await incrementRateLimit({ identifier, windowSeconds: SIGN_IN_WINDOW_SECONDS });
  } catch (error) {
    return publicError(error);
  }
  if (rate.count > SIGN_IN_MAX) {
    return publicError({ ok: false, message: 'Too many attempts. Try again later.', code: 'RATE_LIMITED' });
  }

  let user;
  try {
    user = await findUserByEmail(parsed.email);
  } catch (error) {
    return publicError(error);
  }

  if (!user || !user.passwordHash) {
    try {
      const ip = await ipIdentifier();
      await incrementRateLimit({ identifier: ip, windowSeconds: SIGN_IN_WINDOW_SECONDS });
    } catch {}
    return publicError({ ok: false, message: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' });
  }

  let valid;
  try {
    valid = await verifyPassword(parsed.password, user.passwordHash);
  } catch {
    return publicError({ ok: false, message: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' });
  }

  if (!valid) {
    return publicError({ ok: false, message: 'Invalid email or password.', code: 'INVALID_CREDENTIALS' });
  }

  if (!user.isActive) {
    return publicError({ ok: false, message: 'Account is deactivated.', code: 'ACCOUNT_DEACTIVATED' });
  }

  try {
    await setSessionCookie({ userId: String(user.id), tokenVersion: user.tokenVersion ?? 0 });
    await recordSignIn(String(user.id));
    await audit({
      userId: user.id,
      action: 'SIGN_IN',
      entity: 'User',
      entityId: user.id,
      summary: 'User signed in.',
    });
  } catch (error) {
    logServerError(error, { action: 'signIn' });
    return publicError({ ok: false, message: 'Something went wrong. Please try again.', code: 'INTERNAL_ERROR' });
  }

  revalidatePath('/');
  redirect('/admin');
}

export async function signOut() {
  let userId = null;
  try {
    const user = await requireUser();
    userId = user.id;
  } catch {}

  try {
    await clearSessionCookie();
    if (userId) {
      await audit({ userId, action: 'SIGN_OUT', entity: 'User', entityId: userId, summary: 'User signed out.' });
    }
  } catch (error) {
    logServerError(error, { action: 'signOut' });
  }

  revalidatePath('/');
  redirect('/admin/sign-in');
}

const resetRequestSchema = z.object({
  email: z.string().email('Invalid email.'),
});

export async function requestReset(previousState, formData) {
  const email = formData.get('email');

  let parsed;
  try {
    parsed = parseOrThrow(resetRequestSchema, { email });
  } catch (error) {
    return publicError(error);
  }

  const identifier = `${await ipIdentifier()}:${emailIdentifier(parsed.email)}`;
  let rate;
  try {
    rate = await incrementRateLimit({ identifier, windowSeconds: RESET_WINDOW_SECONDS });
  } catch (error) {
    return publicError(error);
  }
  if (rate.count > RESET_MAX) {
    return publicError({ ok: false, message: 'Too many attempts. Try again later.', code: 'RATE_LIMITED' });
  }

  let user;
  try {
    user = await findUserByEmail(parsed.email);
  } catch (error) {
    return publicError(error);
  }

  if (!user || !user.isActive) {
    return publicError({ ok: false, message: 'If an account exists, a reset link will be sent.', code: 'NO_USER' });
  }

  let token;
  try {
    token = makeResetToken();
    await createPasswordResetToken({ userId: user.id, token });
    await audit({
      userId: user.id,
      action: 'REQUEST_RESET',
      entity: 'User',
      entityId: user.id,
      summary: 'Password reset requested.',
    });
  } catch (error) {
    logServerError(error, { action: 'requestReset' });
    return publicError({ ok: false, message: 'Something went wrong. Please try again.', code: 'INTERNAL_ERROR' });
  }

  try {
    const env = getCoreEnv();
    const link = `${env.APP_URL}/admin/reset-password?token=${encodeURIComponent(token)}&email=${encodeURIComponent(parsed.email)}`;
    await sendAuthEmail({ to: parsed.email, link, label: 'password reset' });
  } catch (error) {
    logServerError(error, { action: 'requestResetEmail' });
  }

  revalidatePath('/admin/reset-password');
  return { ok: true, message: 'If an account exists, a reset link will be sent.' };
}

const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required.'),
  email: z.string().email('Invalid email.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  confirmation: z.string().min(1, 'Confirm your password.'),
});

export async function resetPassword(previousState, formData) {
  const token = formData.get('token');
  const email = formData.get('email');
  const password = formData.get('password');
  const confirmation = formData.get('confirmation');

  let parsed;
  try {
    parsed = parseOrThrow(resetPasswordSchema, { token, email, password, confirmation });
  } catch (error) {
    return publicError(error);
  }

  if (parsed.password !== parsed.confirmation) {
    return publicError({ ok: false, message: 'Passwords do not match.', code: 'PASSWORD_MISMATCH' });
  }

  let user;
  try {
    user = await findUserByEmail(parsed.email);
  } catch (error) {
    return publicError(error);
  }

  if (!user) {
    return publicError({ ok: false, message: 'Invalid reset link.', code: 'INVALID_TOKEN' });
  }

  try {
    await consumePasswordResetToken({ token: parsed.token, userId: user.id });
    await updatePassword({ userId: user.id, passwordHash: await hashPassword(parsed.password), bumpTokenVersion: true });
    await audit({
      userId: user.id,
      action: 'RESET_PASSWORD',
      entity: 'User',
      entityId: user.id,
      summary: 'Password reset completed.',
    });
  } catch (error) {
    if (error.name === 'AppError') return publicError(error);
    logServerError(error, { action: 'resetPassword' });
    return publicError({ ok: false, message: 'Something went wrong. Please try again.', code: 'INTERNAL_ERROR' });
  }

  await sendBestEffortEmail({
    to: parsed.email,
    subject: 'Your HJAMM password was changed',
    heading: 'Password updated',
    body: 'Your HJAMM admin password was changed successfully. If this was not you, contact an administrator immediately.',
    label: 'password-reset-confirmation',
  });

  revalidatePath('/admin/sign-in');
  return { ok: true, message: 'Password updated. You can sign in.' };
}

const setPasswordSchema = z.object({
  token: z.string().min(1, 'Token is required.'),
  email: z.string().email('Invalid email.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  confirmation: z.string().min(1, 'Confirm your password.'),
});

export async function setPassword(previousState, formData) {
  const token = formData.get('token');
  const email = formData.get('email');
  const password = formData.get('password');
  const confirmation = formData.get('confirmation');

  let parsed;
  try {
    parsed = parseOrThrow(setPasswordSchema, { token, email, password, confirmation });
  } catch (error) {
    return publicError(error);
  }

  if (parsed.password !== parsed.confirmation) {
    return publicError({ ok: false, message: 'Passwords do not match.', code: 'PASSWORD_MISMATCH' });
  }

  let user;
  try {
    user = await findUserByEmail(parsed.email);
  } catch (error) {
    return publicError(error);
  }

  if (!user) {
    return publicError({ ok: false, message: 'Invalid invite link.', code: 'INVALID_TOKEN' });
  }

  if (!user.isActive) {
    return publicError({ ok: false, message: 'Account is inactive.', code: 'INACTIVE' });
  }

  try {
    await consumePasswordResetToken({ token: parsed.token, userId: user.id });
    await updatePassword({ userId: user.id, passwordHash: await hashPassword(parsed.password), bumpTokenVersion: true });
    await audit({
      userId: user.id,
      action: 'SET_PASSWORD',
      entity: 'User',
      entityId: user.id,
      summary: 'Invitee set password.',
    });
  } catch (error) {
    if (error.name === 'AppError') return publicError(error);
    logServerError(error, { action: 'setPassword' });
    return publicError({ ok: false, message: 'Something went wrong. Please try again.', code: 'INTERNAL_ERROR' });
  }

  await sendBestEffortEmail({
    to: parsed.email,
    subject: 'Your HJAMM admin account is ready',
    heading: 'Account setup completed',
    body: 'Your HJAMM admin password has been set successfully. You can now sign in to the dashboard.',
    action: {
      label: 'Open admin sign-in',
      url: `${getCoreEnv().APP_URL}/admin/sign-in`,
    },
    label: 'set-password-confirmation',
  });

  revalidatePath('/admin/sign-in');
  return { ok: true, message: 'Password set. You can sign in.' };
}
