'use server';

import { z } from 'zod';

import { createVolunteerApplicationData } from '@/lib/data/public/ministries';
import { incrementRateLimit } from '@/lib/data/admin/auth';
import { publicError, rateLimited } from '@/lib/errors';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import {
  notificationRecipients,
  sendBestEffortEmail,
} from '@/lib/transactionalEmail';
import { getCoreEnv } from '@/lib/env';

const volunteerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  phone: z.string().trim().min(7, 'Enter a valid phone number.').max(40),
  ministryId: z.string().optional(),
  website: z.string().optional(),
});

export async function submitVolunteerApplication(previousState, formData) {
  void previousState;
  const parsed = volunteerSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    ministryId: formData.get('ministryId') || undefined,
    website: formData.get('website') || '',
  });

  if (!parsed.success) {
    return {
      ok: false,
      message: 'Please check the highlighted details.',
      fieldErrors: Object.fromEntries(
        parsed.error.issues.map((issue) => [
          issue.path.join('.'),
          issue.message,
        ]),
      ),
    };
  }

  if (parsed.data.website) {
    return { ok: true, message: 'Thank you. Your application was received.' };
  }

  try {
    const headerList = await headers();
    const forwarded = headerList.get('x-forwarded-for');
    const ip =
      forwarded
        ? forwarded.split(',')[0].trim()
        : headerList.get('x-real-ip') || 'unknown';
    const identifier = `volunteer:${ip}:${createHash('sha256')
      .update(parsed.data.email)
      .digest('hex')
      .slice(0, 32)}`;
    const rate = await incrementRateLimit({
      identifier,
      windowSeconds: 15 * 60,
    });
    if (rate.count > 5) throw rateLimited();

    const application = await createVolunteerApplicationData({
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      phone: parsed.data.phone,
      ministryId: parsed.data.ministryId ?? null,
    });
    const recipients = await notificationRecipients();
    await sendBestEffortEmail({
      to: recipients,
      subject: 'New volunteer application received',
      heading: 'New volunteer application',
      body: [
        `Name: ${parsed.data.name}`,
        `Email: ${parsed.data.email}`,
        `Phone: ${parsed.data.phone}`,
        `Ministry ID: ${application.ministryId || 'General application'}`,
      ].join('\n'),
      action: {
        label: 'Open submissions inbox',
        url: `${getCoreEnv().APP_URL}/admin/submissions`,
      },
      label: 'volunteer-application-notification',
    });
    await sendBestEffortEmail({
      to: parsed.data.email,
      subject: 'Your HJAMM ministry application was received',
      heading: 'Thank you for volunteering',
      body: `Thank you, ${parsed.data.name}. Your application has been received by the HJAMM ministry team and will be reviewed.`,
      label: 'volunteer-application-acknowledgement',
    });
    return {
      ok: true,
      message: 'Thank you. Your ministry application was received.',
      fieldErrors: {},
    };
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}
