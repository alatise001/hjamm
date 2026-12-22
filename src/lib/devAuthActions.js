'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import {
  COOKIE_OPTIONS,
  DEV_COOKIE,
  isDevAuthEnabled,
  safeAdminPath,
  signDevToken,
} from '@/lib/devAuth';

export async function devLogin(previousState, formData) {
  void previousState;

  if (!isDevAuthEnabled()) {
    return { ok: false, message: 'Demo login is disabled.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(DEV_COOKIE, signDevToken(), COOKIE_OPTIONS);

  const next = safeAdminPath(formData.get('next')) ?? '/admin';
  redirect(next);
}
