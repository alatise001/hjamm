import "server-only";

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCoreEnv } from '@/lib/env';
import { signToken, verifyToken } from '@/lib/authToken';
import { db } from '@/prisma/db';
import { databaseError, logServerWarning } from '@/lib/errors';

const COOKIE_NAME = 'admin_session';
const SESSION_MAX_AGE_SECONDS = 86400; // 1 day

export async function requireUser() {
  const env = getCoreEnv();
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    try {
      redirect('/admin/sign-in');
    } catch (e) {
      throw e;
    }
  }

  let payload;
  try {
    payload = await verifyToken({ token, secret: env.JWT_SECRET });
  } catch {
    try {
      redirect('/admin/sign-in');
    } catch (e) {
      throw e;
    }
  }

  let user;
  try {
    user = payload.userId
      ? await db.orm.users.where({ id: payload.userId }).first()
      : payload.legacyEmail
        ? await db.orm.users.where({ email: payload.legacyEmail.toLowerCase() }).first()
        : null;
  } catch (error) {
    logServerWarning(error, { action: 'requireUser' });
    throw databaseError();
  }

  if (!user || !user.isActive) {
    try {
      redirect('/admin/sign-in');
    } catch (e) {
      throw e;
    }
  }

  const tokenVersion = user.tokenVersion ?? 0;
  if (Number(payload.tokenVersion) !== tokenVersion) {
    try {
      redirect('/admin/sign-in');
    } catch (e) {
      throw e;
    }
  }

  return {
    id: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    role: user.role,
    isActive: user.isActive,
    tokenVersion: user.tokenVersion ?? 0,
  };
}

export function requireRole(...roles) {
  return async function requireUserWithRole() {
    const user = await requireUser();
    if (!roles.includes(user.role)) {
      return { denied: true };
    }
    return user;
  };
}

export async function setSessionCookie({ userId, tokenVersion }) {
  const env = getCoreEnv();
  const token = await signToken({
    userId,
    tokenVersion,
    secret: env.JWT_SECRET,
    expiresInSeconds: SESSION_MAX_AGE_SECONDS,
  });

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.NODE_ENV === 'production',
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: '/',
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 0,
    path: '/',
  });
}
