import 'dotenv/config';

import { MongoClient, ObjectId } from 'mongodb';

const prayerLines = [
  {
    name: 'Holy Spirit Prayer Line',
    frequency: 'DAILY',
    scheduleNote: '10:00 PM ET (Sat–Thu) | 9:00 PM ET (Fri)',
    dialNumber: '+1-605-472-5461',
    accessCode: '181518',
    sortOrder: 1,
  },
  {
    name: 'Rosary Prayer',
    frequency: 'DAILY',
    scheduleNote: '9:00 PM ET (Sat–Thu) | 8:00 PM ET (Fri)',
    dialNumber: '+1-605-475-4820',
    accessCode: '347692',
    sortOrder: 2,
  },
  {
    name: 'Gethsemane Hour Prayer',
    frequency: 'WEEKLY',
    scheduleNote: '11:45 PM ET every Thursday',
    dialNumber: '+1-605-475-4820',
    accessCode: '347692',
    sortOrder: 3,
  },
  {
    name: '1st Saturday Devotion',
    frequency: 'MONTHLY',
    scheduleNote: '12:00 PM ET on the first Saturday of each month',
    dialNumber: '+1-605-475-4820',
    accessCode: '347692',
    sortOrder: 4,
  },
  {
    name: 'Youth Ministry Prayer',
    frequency: 'WEEKLY',
    scheduleNote: '1:00 PM ET every Saturday',
    dialNumber: '+1-712-775-7270',
    accessCode: '435567',
    sortOrder: 5,
  },
  {
    name: 'Divine Mercy Prayer',
    frequency: 'WEEKLY',
    scheduleNote: '3:00 PM ET every Friday',
    dialNumber: '+1-605-472-5461',
    accessCode: '1815180',
    sortOrder: 6,
  },
];

const scheduleEntries = [
  {
    title: 'Morning Devotion',
    description: 'Daily morning prayer and reflection.',
    time: '06:00',
    timezone: 'America/New_York',
    daysOfWeek: [1, 2, 3, 4, 5],
    onDate: null,
    youtubeUrl: null,
    sortOrder: 1,
  },
  {
    title: 'Sunday Service',
    description: 'Weekly worship service.',
    time: '09:00',
    timezone: 'America/New_York',
    daysOfWeek: [0],
    onDate: null,
    youtubeUrl: null,
    sortOrder: 2,
  },
  {
    title: 'Special Midweek Teaching',
    description: 'One-time teaching session.',
    time: '18:00',
    timezone: 'America/New_York',
    daysOfWeek: [],
    onDate: new Date('2027-01-13T00:00:00-05:00'),
    youtubeUrl: null,
    sortOrder: 3,
  },
];

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required.');
const client = new MongoClient(databaseUrl);

try {
  await client.connect();
  const db = client.db();
  const now = new Date();

  const lineCollection = db.collection('prayer_lines');
  const existingLines = await lineCollection
    .find({ name: { $in: prayerLines.map(({ name }) => name) } })
    .project({ name: 1 })
    .toArray();
  const lineNames = new Set(existingLines.map(({ name }) => name));
  const newLines = prayerLines
    .filter(({ name }) => !lineNames.has(name))
    .map((line) => ({
      _id: new ObjectId(),
      ...line,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    }));
  if (newLines.length) await lineCollection.insertMany(newLines);

  const scheduleCollection = db.collection('schedule_entries');
  const existingEntries = await scheduleCollection
    .find({ title: { $in: scheduleEntries.map(({ title }) => title) } })
    .project({ title: 1 })
    .toArray();
  const titles = new Set(existingEntries.map(({ title }) => title));
  const newEntries = scheduleEntries
    .filter(({ title }) => !titles.has(title))
    .map((entry) => ({
      _id: new ObjectId(),
      ...entry,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    }));
  if (newEntries.length) await scheduleCollection.insertMany(newEntries);
  if (existingEntries.length) {
    await scheduleCollection.bulkWrite(
      existingEntries.flatMap(({ title }) => {
        const entry = scheduleEntries.find((candidate) => candidate.title === title);
        if (!entry) return [];
        return {
          updateOne: {
            filter: { title },
            update: {
              $set: {
                ...entry,
                updatedAt: now,
              },
            },
          },
        };
      }),
    );
  }

  console.log(
    `Added ${newLines.length} prayer lines and ${newEntries.length} schedule entries; synchronized ${existingEntries.length} schedule timezones.`,
  );
} finally {
  await client.close();
}
