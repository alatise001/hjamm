import { cache } from 'react';

import { db } from '@/prisma/db';

export const getAdminSettings = cache(async () => {
  const settings = await db.orm.site_settings.where({ key: 'main' }).first();

  return settings || null;
});
