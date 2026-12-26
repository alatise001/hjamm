import "server-only";

import { cache } from "react";

import { db } from "@/prisma/db";
import { logServerWarning } from "@/lib/errors";

const FALLBACK_SETTINGS = {
  contactEmail: "intercession@hjamm.org",
  contactPhone: "+234 (0) 800 HJAMM 000",
  address: "Hearts of Jesus and Mary Chapel, Spiritual City",
  facebookUrl: "https://www.facebook.com/share/g/1H6ipownfg/?mibextid=wwXIfr",
  youtubeUrl: "https://youtube.com/@heartsofjesusandmaryminist4802",
  instagramUrl: "https://www.instagram.com/hjamm_1",
  tiktokUrl: "https://www.tiktok.com/@heartsofjesusandm4",
  donateUrl: null,
  footerText:
    "A ministry dedicated to the traditional Catholic devotions, healing prayer, and the spiritual nourishment of the faithful through the intercession of the Hearts of Jesus and Mary.",
  announcementText: null,
  announcementUrl: null,
  announcementActive: false,
};

export const getPublicSiteSettings = cache(
  async function getPublicSiteSettings() {
    try {
      const settings = await db.orm.site_settings
        .where({ key: "main" })
        .first();
      return { ...FALLBACK_SETTINGS, ...settings };
    } catch (error) {
      logServerWarning(error, { action: "getPublicSiteSettings" });
      return FALLBACK_SETTINGS;
    }
  },
);
