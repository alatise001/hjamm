'use server';

import { z } from 'zod';

import { createPrayerRequestData } from '@/lib/data/public/submissions';
import { publicError } from '@/lib/errors';
import {
  notificationRecipients,
  sendBestEffortEmail,
} from '@/lib/transactionalEmail';
import { getCoreEnv } from '@/lib/env';

const prayerSchema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address.')
    .max(254)
    .optional()
    .or(z.literal('')),
  message: z
    .string()
    .trim()
    .min(20, 'Prayer request must be at least 20 characters.')
    .max(4000),
  urgent: z.boolean(),
  website: z.string().optional(),
});

export async function submitPrayerRequest(previousState, formData) {
  void previousState;
  const parsed = prayerSchema.safeParse({
    name: formData.get('name') || undefined,
    email: formData.get('email') || '',
    message: formData.get('message'),
    urgent: formData.get('urgent') === 'true',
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
    return { ok: true, message: 'Prayer request submitted successfully.' };
  }

  try {
    const request = await createPrayerRequestData({
      name: parsed.data.name,
      email: parsed.data.email || '',
      message: parsed.data.message,
      isUrgent: parsed.data.urgent,
    });
    const recipients = await notificationRecipients();
    await sendBestEffortEmail({
      to: recipients,
      subject: parsed.data.urgent
        ? 'URGENT prayer request received'
        : 'New prayer request received',
      heading: parsed.data.urgent
        ? 'Urgent prayer request'
        : 'New prayer request',
      body: [
        `Name: ${parsed.data.name || 'Anonymous'}`,
        `Email: ${parsed.data.email || 'Not provided'}`,
        `Urgent: ${parsed.data.urgent ? 'Yes' : 'No'}`,
        '',
        parsed.data.message,
      ].join('\n'),
      action: {
        label: 'Open submissions inbox',
        url: `${getCoreEnv().APP_URL}/admin/submissions`,
      },
      label: 'prayer-request-notification',
    });
    if (parsed.data.email) {
      await sendBestEffortEmail({
        to: parsed.data.email,
        subject: 'We received your prayer request',
        heading: 'Your prayer request was received',
        body: `Thank you, ${
          parsed.data.name || 'friend'
        }. Your request has been sent to the HJAMM intercessory ministry team.`,
        label: 'prayer-request-acknowledgement',
      });
    }
    return {
      ok: true,
      message: 'Prayer request submitted successfully.',
      fieldErrors: {},
    };
  } catch (error) {
    return { ...publicError(error), fieldErrors: {} };
  }
}
