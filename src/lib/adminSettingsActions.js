'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { assertAdminSession } from '@/lib/auth';
import { db } from '@/prisma/db';
import { routes } from '@/routes';

const settingsSchema = z.object({
  contactEmail: z.string().trim().optional().or(z.literal('')),
  contactPhone: z.string().trim().optional().or(z.literal('')),
  donateUrl: z.string().trim().optional().or(z.literal('')),
  instagramUrl: z.string().trim().optional().or(z.literal('')),
  facebookUrl: z.string().trim().optional().or(z.literal('')),
  youtubeUrl: z.string().trim().optional().or(z.literal('')),
  tiktokUrl: z.string().trim().optional().or(z.literal('')),
  footerText: z.string().trim().optional().or(z.literal('')),
  announcementText: z.string().trim().optional().or(z.literal('')),
  announcementUrl: z.string().trim().optional().or(z.literal('')),
  announcementActive: z.boolean(),
});

function errorState(message, fieldErrors = {}) {
  return { ok: false, message, fieldErrors };
}

function parseForm(formData) {
  const raw = {
    contactEmail: formData.get('contactEmail'),
    contactPhone: formData.get('contactPhone'),
    donateUrl: formData.get('donateUrl'),
    instagramUrl: formData.get('instagramUrl'),
    facebookUrl: formData.get('facebookUrl'),
    youtubeUrl: formData.get('youtubeUrl'),
    tiktokUrl: formData.get('tiktokUrl'),
    footerText: formData.get('footerText'),
    announcementText: formData.get('announcementText'),
    announcementUrl: formData.get('announcementUrl'),
    announcementActive: formData.get('announcementActive') === 'true',
  };

  const parsed = settingsSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors = {};

    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }

    return { data: null, fieldErrors };
  }

  return { data: parsed.data, fieldErrors: {} };
}

export async function updateAdminSettings(previousState, formData) {
  void previousState;

  await assertAdminSession();

  const { data, fieldErrors } = parseForm(formData);

  if (!data) {
    return errorState('Please correct the highlighted fields.', fieldErrors);
  }

  try {
    const existing = await db.orm.site_settings.where({ key: 'main' }).first();

    if (existing) {
      await db.orm.site_settings.where({ id: existing.id }).update({
        contactEmail: data.contactEmail || null,
        contactPhone: data.contactPhone || null,
        donateUrl: data.donateUrl || null,
        instagramUrl: data.instagramUrl || null,
        facebookUrl: data.facebookUrl || null,
        youtubeUrl: data.youtubeUrl || null,
        tiktokUrl: data.tiktokUrl || null,
        footerText: data.footerText || null,
        announcementText: data.announcementText || null,
        announcementUrl: data.announcementUrl || null,
        announcementActive: data.announcementActive,
      });
    } else {
      await db.orm.site_settings.create({
        key: 'main',
        contactEmail: data.contactEmail || null,
        contactPhone: data.contactPhone || null,
        donateUrl: data.donateUrl || null,
        instagramUrl: data.instagramUrl || null,
        facebookUrl: data.facebookUrl || null,
        youtubeUrl: data.youtubeUrl || null,
        tiktokUrl: data.tiktokUrl || null,
        footerText: data.footerText || null,
        announcementText: data.announcementText || null,
        announcementUrl: data.announcementUrl || null,
        announcementActive: data.announcementActive,
      });
    }
  } catch {
    return errorState(
      'Settings could not be saved. Please try again.',
    );
  }

  revalidatePath(routes.adminSettings);
  redirect(`${routes.adminSettings}?saved=true`);
}
