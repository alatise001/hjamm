import 'server-only';

import { getCoreEnv } from '@/lib/env';

function firstHeaderValue(headers, name) {
  const raw = headers.get(name);
  if (!raw) return '';
  return raw.split(',')[0].trim();
}

function parseOrigin(value) {
  if (!value || value === 'null') return null;
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

function getRequestOrigin(request) {
  const host =
    firstHeaderValue(request.headers, 'x-forwarded-host') ||
    firstHeaderValue(request.headers, 'host');
  if (!host) return null;

  const forwardedProto = firstHeaderValue(
    request.headers,
    'x-forwarded-proto',
  ).replace(/:$/, '');
  let protocol = forwardedProto ? `${forwardedProto}:` : '';
  if (!protocol) {
    try {
      protocol = new URL(request.url).protocol;
    } catch {
      protocol = '';
    }
  }
  if (protocol !== 'http:' && protocol !== 'https:') {
    return null;
  }

  return parseOrigin(`${protocol}//${host}`);
}

/**
 * Verifies that a state-changing Route Handler request originates from the
 * same origin serving the request or the configured APP_URL.
 */
export function isAllowedRequestOrigin(request) {
  const origin = parseOrigin(request.headers.get('origin'));
  if (!origin) return false;

  const requestOrigin = getRequestOrigin(request);
  if (requestOrigin && origin === requestOrigin) {
    return true;
  }

  const appOrigin = parseOrigin(getCoreEnv().APP_URL);
  return Boolean(appOrigin && origin === appOrigin);
}

/**
 * Returns a 403 JSON response when a Route Handler request fails origin checks,
 * or null when the request origin is allowed.
 */
export function rejectInvalidOrigin(request) {
  if (isAllowedRequestOrigin(request)) {
    return null;
  }

  return Response.json(
    { ok: false, message: 'Invalid request origin.', code: 'FORBIDDEN' },
    { status: 403 },
  );
}
