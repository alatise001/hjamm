'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { requireUser } from '@/lib/auth';
import { isObjectIdString } from '@/lib/defaults';
import {
  createTeamMemberData,
  updateTeamMemberData,
  updateTestimonialStatus,
} from '@/lib/data/admin/content';
import { publicError } from '@/lib/errors';
import { resolveContentImage } from '@/lib/adminContentImageActions';

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Full name is required.').max(180),
  title: z.string().trim().min(1, 'Role is required.').max(180),
  bio: z.string().trim().max(4000).optional(),
  photoUrl: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        value.startsWith('/') ||
        z.string().url().safeParse(value).success,
      'Enter a valid photo URL.',
    )
    .transform((value) => value || undefined)
    .optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isVisible: z.boolean(),
});

function readProfile(formData) {
  return {
    name: formData.get('name'),
    title: formData.get('title'),
    bio: formData.get('bio') || undefined,
    photoUrl: formData.get('photoUrl') || '',
    sortOrder: formData.get('displayOrder') || 0,
    isVisible: formData.get('status') === 'PUBLISHED',
  };
}

function revalidateTeam() {
  revalidatePath('/admin/team');
  revalidatePath('/admin/testimonials');
  revalidatePath('/about-us');
  revalidatePath('/');
}

async function saveProfile(formData, id) {
  await requireUser();
  const imagePublicId = String(formData.get('imagePublicId') || '');
  if (imagePublicId) {
    formData.set(
      'photoUrl',
      await resolveContentImage({ kind: 'team', publicId: imagePublicId }),
    );
  } else if (id) {
    const current = formData.get('currentPhotoUrl');
    if (typeof current === 'string') formData.set('photoUrl', current);
  }
  const parsed = profileSchema.safeParse(readProfile(formData));
  if (!parsed.success) {
    return {
      ok: false,
      message: 'Invalid profile details.',
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [
          issue.path.join('.'),
          issue.message,
        ]),
      ),
    };
  }
  const profile = id
    ? await updateTeamMemberData({ id, ...parsed.data })
    : await createTeamMemberData(parsed.data);
  revalidateTeam();
  return { ok: true, profileId: profile.id };
}

export async function createTeamMember(previousState, formData) {
  void previousState;
  try {
    return await saveProfile(formData);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

export async function updateTeamMember(previousState, payload) {
  void previousState;
  const { profileId, formData } = payload;
  if (!isObjectIdString(profileId) || !(formData instanceof FormData)) {
    return { ok: false, message: 'Invalid profile id.', fieldErrors: {} };
  }
  try {
    return await saveProfile(formData, profileId);
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}

async function moderateTestimonial(formData, status, notice) {
  let next;
  try {
    await requireUser();
    const id = formData.get('id');
    if (!isObjectIdString(id)) {
      return { ok: false, message: 'Invalid testimonial id.' };
    }
    await updateTestimonialStatus(id, status);
    revalidateTeam();
    next = formData.get('next');
  } catch (error) {
    return publicError(error);
  }
  if (typeof next === 'string' && next.startsWith('/')) {
    redirect(`${next}?notice=${notice}`);
  }
  return { ok: true, message: `Testimonial ${notice}.` };
}

export async function approveTestimonial(formData) {
  return moderateTestimonial(formData, 'APPROVED', 'approved');
}

export async function hideTestimonial(formData) {
  return moderateTestimonial(formData, 'REJECTED', 'hidden');
}
