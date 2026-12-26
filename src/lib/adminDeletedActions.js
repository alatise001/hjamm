'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireRole } from '@/lib/auth';
import { restoreDeletedRecord } from '@/lib/data/admin/deleted';
import { forbidden, publicError } from '@/lib/errors';
import { routes } from '@/routes';

export async function restoreDeletedItem(previousState, formData) {
  void previousState;
  try {
    const actor = await requireRole('ADMIN')();
    if (actor?.denied) throw forbidden();
    const id = formData.get('id');
    const restored = await restoreDeletedRecord(id);
    revalidatePath('/admin/deleted');
    revalidatePath('/');
    redirect(routes.adminRestoreOutcome(String(id).replace(':', '~')));
    return { ok: true, restored };
  } catch (error) {
    if (error?.digest?.startsWith('NEXT_REDIRECT')) throw error;
    return publicError(error);
  }
}
