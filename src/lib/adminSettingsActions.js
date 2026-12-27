'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireRole } from '@/lib/auth';
import { saveAdminSettings } from '@/lib/data/admin/settings';
import { forbidden, publicError } from '@/lib/errors';

const optionalText = z.string().trim().max(1000).optional().or(z.literal(''));
const optionalUrl = z
  .string()
  .trim()
  .url('Enter a valid http(s) URL.')
  .refine(
    (value) => /^https?:\/\//i.test(value),
    'Only http and https links are allowed.',
  )
  .max(4000)
  .optional()
  .or(z.literal(''));

const settingsSchema = z.object({
  contactEmail: z
    .string()
    .trim()
    .email('Enter a valid contact email.')
    .max(254)
    .optional()
    .or(z.literal('')),
  contactPhone: optionalText,
  address: optionalText,
  donateUrl: optionalUrl,
  instagramUrl: optionalUrl,
  facebookUrl: optionalUrl,
  youtubeUrl: optionalUrl,
  tiktokUrl: optionalUrl,
  footerText: z.string().trim().max(2000).optional().or(z.literal('')),
  announcementText: z.string().trim().max(500).optional().or(z.literal('')),
  announcementUrl: optionalUrl,
  announcementActive: z.boolean(),
});

function values(formData) {
  return {
    contactEmail: formData.get('contactEmail') || '',
    contactPhone: formData.get('contactPhone') || '',
    address: formData.get('address') || '',
    donateUrl: formData.get('donateUrl') || '',
    instagramUrl: formData.get('instagramUrl') || '',
    facebookUrl: formData.get('facebookUrl') || '',
    youtubeUrl: formData.get('youtubeUrl') || '',
    tiktokUrl: formData.get('tiktokUrl') || '',
    footerText: formData.get('footerText') || '',
    announcementText: formData.get('announcementText') || '',
    announcementUrl: formData.get('announcementUrl') || '',
    announcementActive: formData.get('announcementActive') === 'true',
  };
}

export async function updateAdminSettings(previousState, formData) {
  void previousState;
  try {
    const actor = await requireRole('ADMIN')();
    if (actor?.denied) throw forbidden();
    const parsed = settingsSchema.safeParse(values(formData));
    if (!parsed.success) {
      return {
        ok: false,
        message: 'Invalid site settings.',
        fieldErrors: Object.fromEntries(
          parsed.error.issues.map((issue) => [
            issue.path.join('.'),
            issue.message,
          ]),
        ),
      };
    }
    const normalized = Object.fromEntries(
      Object.entries(parsed.data).map(([key, value]) => [
        key,
        value === '' ? null : value,
      ]),
    );
    if (normalized.announcementActive && !normalized.announcementText) {
      return {
        ok: false,
        message: 'Add announcement text before turning the banner on.',
        fieldErrors: {
          announcementText: 'Announcement text is required when active.',
        },
      };
    }
    await saveAdminSettings(normalized);
    revalidatePath('/', 'layout');
    revalidatePath('/admin/settings');
    return { ok: true, message: 'Settings saved successfully.' };
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}
