import 'dotenv/config';

import { MongoClient, ObjectId } from 'mongodb';

const settings = {
  key: 'main',
  contactEmail: 'intercession@hjamm.org',
  contactPhone: '+234 (0) 800 HJAMM 000',
  address: 'Hearts of Jesus and Mary Chapel, Spiritual City',
  facebookUrl: 'https://www.facebook.com/share/g/1H6ipownfg/?mibextid=wwXIfr',
  youtubeUrl: 'https://youtube.com/@heartsofjesusandmaryminist4802',
  instagramUrl: 'https://www.instagram.com/hjamm_1',
  tiktokUrl: 'https://www.tiktok.com/@heartsofjesusandm4',
  donateUrl: null,
  footerText:
    'A ministry dedicated to the traditional Catholic devotions, healing prayer, and the spiritual nourishment of the faithful through the intercession of the Hearts of Jesus and Mary.',
  announcementText: null,
  announcementUrl: null,
  announcementActive: false,
};

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required.');
const client = new MongoClient(databaseUrl);

try {
  await client.connect();
  const db = client.db();
  const collection = db.collection('site_settings');
  const existing = await collection.findOne({ key: 'main' });
  if (!existing) {
    await collection.insertOne({
      _id: new ObjectId(),
      ...settings,
      updatedAt: new Date(),
    });
    console.log('Created the main site settings record.');
  } else {
    console.log('Main site settings record already exists; no changes made.');
  }
} finally {
  await client.close();
}
