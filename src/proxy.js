import { NextResponse } from 'next/server';
import { SignJWT, jwtVerify } from 'jose';

const COOKIE_NAME = 'admin_session';
const PUBLIC_AUTH_PATHS = ['/admin/sign-in', '/admin/reset-password', '/admin/check-email', '/admin/set-password'];

async function verifyJwt(token) {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    await jwtVerify(token, secret, { algorithms: ['HS256'] });
    return true;
  } catch {
    return false;
  }
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const isAuthPath = PUBLIC_AUTH_PATHS.includes(pathname);

  if (token) {
    const valid = await verifyJwt(token);
    if (valid) {
      if (isAuthPath) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      return NextResponse.next();
    }
    const response = NextResponse.redirect(new URL('/admin/sign-in', request.url));
    response.cookies.set(COOKIE_NAME, '', {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 0,
      path: '/',
    });
    return response;
  }

  if (!isAuthPath && pathname.startsWith('/admin')) {
    return NextResponse.redirect(new URL('/admin/sign-in', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
