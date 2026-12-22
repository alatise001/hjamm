export const settings = {
  id: 'ss-00000001',
  key: 'main',
  contactEmail: 'info@example.test',
  contactPhone: '000-000-0000',
  donateUrl: 'https://example.test/donate',
  instagramUrl: 'https://instagram.com/example',
  facebookUrl: 'https://facebook.com/example',
  youtubeUrl: 'https://youtube.com/example',
  tiktokUrl: 'https://tiktok.com/@example',
  footerText: 'Hearts of Jesus & Mary Ministries',
  announcementText: null,
  announcementUrl: null,
  announcementActive: false,
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
  updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60),
};

export const getAdminSettings = async () => {
  return settings || null;
};
