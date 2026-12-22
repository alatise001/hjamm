import jwt from 'jsonwebtoken';

const DEV_SECRET = process.env.JWT_SECRET || 'hjamm-dev-secret';
const DEV_COOKIE = 'admin_session';

/**
 * Demo authentication is a local development convenience only.
 *
 * It is enabled only when BOTH:
 *   - DEMO_AUTH=true is set, and
 *   - NODE_ENV is not "production".
 *
 * In production this always returns false, so no demo session can ever be
 * issued and the real signed-in cookie (see assertAdminSession) is required.
 */
export function isDevAuthEnabled() {
  return process.env.DEMO_AUTH === 'true' && process.env.NODE_ENV !== 'production';
}

/** Signs an ADMIN token that the real assertAdminSession will accept. */
export function signDevToken() {
  return jwt.sign(
    { role: 'ADMIN', email: 'demo@hjamm.local', dev: true },
    DEV_SECRET,
    { expiresIn: '8h' },
  );
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 8 * 60 * 60,
};

/**
 * Returns a safe internal redirect target (must start with /admin), or null.
 * Prevents open redirects via the ?next= param.
 */
export function safeAdminPath(value) {
  const raw = String(value ?? '');

  if (!raw.startsWith('/') || raw.startsWith('//')) return null;
  if (!raw.startsWith('/admin')) return null;

  return raw;
}

export { DEV_COOKIE, COOKIE_OPTIONS };
