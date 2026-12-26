import 'dotenv/config';

import { MongoClient, ObjectId } from 'mongodb';

const ministries = [
  {
    name: 'Intercessory Ministry',
    slug: 'intercessory',
    coordinatorName: 'Josephine Balima',
    description:
      'The Intercessory Ministry dedicates time to pray for the organization and for people in need. Members pray for the requests received by the ministry.',
    meetingSchedule: 'Every Tuesday, 7:00 PM ET',
    contactPhone: null,
    contactEmail: null,
    imageUrl: '/ministries/intercessory.jpg',
  },
  {
    name: 'Youth Ministry',
    slug: 'youth',
    coordinatorName: 'Jane Nwaogu',
    description:
      'The Youth Ministry engages young people in activities that support their spiritual growth and benefit society.',
    meetingSchedule: null,
    contactPhone: '+1 301-802-5687',
    contactEmail: null,
    imageUrl: '/ministries/youth.jpg',
  },
  {
    name: 'Singing Ministry',
    slug: 'singing',
    coordinatorName: 'Jude E. Akagha',
    description:
      'The Singing Ministry serves through sacred music and liturgical worship, offering songs of prayer and thanksgiving.',
    meetingSchedule: null,
    contactPhone: '+1 443-248-1064',
    contactEmail: 'singingministry@hjamm.org',
    imageUrl: '/ministries/singing.jpg',
  },
  {
    name: 'Mission & Charity Ministry',
    slug: 'mission-charity',
    coordinatorName: null,
    description:
      'Mission & Charity Ministry serves the ministry and wider community through mission and charitable work.',
    meetingSchedule: null,
    contactPhone: null,
    contactEmail: null,
    imageUrl: '/ministries/mission.jpg',
  },
  {
    name: 'Testimony Ministry',
    slug: 'testimony',
    coordinatorName: null,
    description:
      'The Testimony Ministry receives stories of God’s mercy and goodness shared by members of the community.',
    meetingSchedule: null,
    contactPhone: '+1 410-935-2572',
    contactEmail: 'testimony@hjamm.org',
    imageUrl: '/ministries/testimony.jpg',
  },
  {
    name: 'Technology Ministry',
    slug: 'technology',
    coordinatorName: null,
    description:
      'The Technology Ministry manages the technical and media aspects of the ministry, including web administration and video publishing.',
    meetingSchedule: null,
    contactPhone: '+1 438-504-2617',
    contactEmail: null,
    imageUrl: '/ministries/technology.jpg',
  },
  {
    name: 'Gethsemane Hour Ministry',
    slug: 'gethsemane',
    coordinatorName: null,
    description:
      'The Gethsemane Hour Ministry gathers for a weekly overnight time of prayer and intercession.',
    meetingSchedule: 'Every Thursday, 11:30 PM to 3:30 AM',
    contactPhone: '+1 718-304-3762',
    contactEmail: null,
    imageUrl: '/ministries/gethsemane.jpg',
  },
  {
    name: 'Rosary Ministry',
    slug: 'rosary',
    coordinatorName: null,
    description:
      'The Rosary Ministry gathers the community for prayer with the Holy Rosary.',
    meetingSchedule: null,
    contactPhone: null,
    contactEmail: null,
    imageUrl: '/ministries/rosary.jpg',
  },
];

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required.');

const client = new MongoClient(databaseUrl);

try {
  await client.connect();
  const db = client.db();
  const collection = db.collection('ministries');
  const existing = await collection
    .find({ slug: { $in: ministries.map(({ slug }) => slug) } })
    .project({ slug: 1 })
    .toArray();
  const existingSlugs = new Set(existing.map(({ slug }) => slug));
  const now = new Date();

  const documents = ministries
    .map((ministry, index) => ({ ministry, sortOrder: index + 1 }))
    .filter(({ ministry }) => !existingSlugs.has(ministry.slug))
    .map(({ ministry, sortOrder }) => ({
      _id: new ObjectId(),
      ...ministry,
      sortOrder,
      isVisible: true,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    }));

  if (documents.length === 0) {
    console.log('No ministry records to add; all source slugs already exist.');
  } else {
    await collection.insertMany(documents);
    console.log(
      `Added ${documents.length} ministries: ${documents
        .map(({ name }) => name)
        .join(', ')}`,
    );
  }
} finally {
  await client.close();
}
