import "server-only";

import { randomBytes } from 'node:crypto';
import { createHash } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { MongoFieldFilter } from '@prisma/orm-mongo/query-ast/execution';
import { db } from '@/prisma/db';
import { newId, isObjectIdString } from '@/lib/defaults';
import { databaseError, logServerError, logServerWarning, notFound, validationError } from '@/lib/errors';

const RESET_TOKEN_TTL_MINUTES = 30;
const RESET_TOKEN_BYTES = 32;
const PASSWORD_MIN_LENGTH = 8;

export async function findUserByEmail(email) {
  if (typeof email !== 'string' || !email) throw validationError('Invalid email.');
  try {
    return await db.orm.users.where({ email: email.toLowerCase() }).first();
  } catch (error) {
    logServerError(error, { action: 'findUserByEmail' });
    throw databaseError();
  }
}

export async function findUserById(id) {
  if (!isObjectIdString(id)) throw validationError('Invalid user id.');
  try {
    return await db.orm.users.where({ id }).first();
  } catch (error) {
    logServerError(error, { action: 'findUserById' });
    throw databaseError();
  }
}

export function hashPassword(password) {
  if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
    throw validationError(`Password must be at least ${PASSWORD_MIN_LENGTH} characters.`);
  }
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function makeResetToken() {
  return randomBytes(RESET_TOKEN_BYTES).toString('hex');
}

export function hashResetToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createPasswordResetToken({ userId, token, ttlMinutes = RESET_TOKEN_TTL_MINUTES }) {
  if (!isObjectIdString(userId)) throw validationError('Invalid user.');
  if (typeof token !== 'string' || !token) throw validationError('Invalid token.');
  const tokenHash = hashResetToken(token);
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);
  try {
    await db.orm.password_reset_tokens.create({
      id: newId(),
      tokenHash,
      expiresAt,
      usedAt: null,
      userId,
    });
    return { tokenHash };
  } catch (error) {
    logServerError(error, { action: 'createPasswordResetToken' });
    throw databaseError();
  }
}

export async function consumePasswordResetToken({ token, userId }) {
  if (!isObjectIdString(userId)) throw validationError('Invalid user.');
  if (typeof token !== 'string' || !token) throw validationError('Invalid token.');
  const tokenHash = hashResetToken(token);
  try {
    const record = await db.orm.password_reset_tokens
      .where({
        tokenHash,
        userId,
        usedAt: null,
      })
      .where(MongoFieldFilter.gt('expiresAt', new Date()))
      .first();
    if (!record) {
      throw notFound();
    }
    await db.orm.password_reset_tokens.where({ id: record.id }).update({
      usedAt: new Date(),
    });
    return record;
  } catch (error) {
    if (error.name === 'AppError') throw error;
    logServerError(error, { action: 'consumePasswordResetToken' });
    throw databaseError();
  }
}

export async function updatePassword({ userId, passwordHash, bumpTokenVersion = true }) {
  if (!isObjectIdString(userId)) throw validationError('Invalid user.');
  if (typeof passwordHash !== 'string' || !passwordHash) {
    throw validationError('Password hash is required.');
  }

  try {
    const data = { passwordHash };
    if (bumpTokenVersion) {
      const user = await db.orm.users.where({ id: userId }).first();
      if (!user) throw notFound();
      data.tokenVersion = (user.tokenVersion ?? 0) + 1;
    }
    await db.orm.users.where({ id: userId }).update(data);
  } catch (error) {
    if (error.name === 'AppError') throw error;
    logServerError(error, { action: 'updatePassword' });
    throw databaseError();
  }
}

export async function recordSignIn(userId) {
  if (!isObjectIdString(userId)) throw validationError('Invalid user.');
  try {
    await db.orm.users.where({ id: userId }).update({
      lastLoginAt: new Date(),
    });
  } catch (error) {
    logServerError(error, { action: 'recordSignIn' });
    throw databaseError();
  }
}

export async function incrementRateLimit({ identifier, windowSeconds }) {
  if (typeof identifier !== 'string' || !identifier) throw validationError('Invalid identifier.');
  if (typeof windowSeconds !== 'number' || windowSeconds <= 0) {
    throw validationError('Invalid window.');
  }
  const now = new Date();
  const windowStart = new Date(now.getTime() - (now.getTime() % (windowSeconds * 1000)));
  try {
    const existing = await db.orm.rate_limits.where({ identifier }).first();
    if (existing) {
      const existingWindowStart = new Date(existing.windowStart);
      if (existingWindowStart.getTime() < windowStart.getTime()) {
        await db.orm.rate_limits.where({ identifier }).update({
          count: 1,
          windowStart,
        });
        return { count: 1 };
      }
      await db.orm.rate_limits.where({ identifier }).update({
        count: existing.count + 1,
      });
      return { count: existing.count + 1 };
    }
    await db.orm.rate_limits.create({
      id: newId(),
      identifier,
      count: 1,
      windowStart,
    });
    return { count: 1 };
  } catch (error) {
    logServerWarning(error, { action: 'incrementRateLimit' });
    throw databaseError();
  }
}
