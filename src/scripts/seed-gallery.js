import 'dotenv/config';

import { MongoClient, ObjectId } from 'mongodb';

const collections = [
  {
    title: 'Sunday Mass Celebration',
    slug: '2015-day-3-sunday-mass-celebration',
    description: 'Sacred moments from the Day 3 Sunday Mass celebration.',
    coverImageUrl: '/gallery/cover1.jpg',
    year: 2015,
    sortOrder: 1,
  },
  {
    title: 'Conclusion',
    slug: '2015-day-3-conclusion',
    description: 'Closing moments from the Day 3 gathering.',
    coverImageUrl: '/gallery/cover2.jpg',
    year: 2015,
    sortOrder: 2,
  },
  {
    title: 'Ministration & Worship',
    slug: '2015-day-2-ministration-and-worship',
    description: 'Ministration and worship from the Day 2 gathering.',
    coverImageUrl: '/gallery/cover3.jpg',
    year: 2015,
    sortOrder: 3,
  },
];

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required.');
const client = new MongoClient(databaseUrl);

try {
  await client.connect();
  const db = client.db();
  const collectionRecords = db.collection('gallery_collections');
  const photoRecords = db.collection('gallery_photos');
  const now = new Date();
  let addedCollections = 0;
  let addedPhotos = 0;

  for (const collection of collections) {
    let record = await collectionRecords.findOne({ slug: collection.slug });
    if (!record) {
      record = {
        _id: new ObjectId(),
        ...collection,
        isPublished: true,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      await collectionRecords.insertOne(record);
      addedCollections += 1;
    }

    const existingPhoto = await photoRecords.findOne({
      collectionId: record._id,
      imageUrl: collection.coverImageUrl,
      deletedAt: null,
    });
    if (!existingPhoto) {
      await photoRecords.insertOne({
        _id: new ObjectId(),
        imageUrl: collection.coverImageUrl,
        caption: collection.title,
        sortOrder: 1,
        source: 'ADMIN',
        status: 'APPROVED',
        submittedBy: null,
        submittedEmail: null,
        deletedAt: null,
        createdAt: now,
        collectionId: record._id,
      });
      addedPhotos += 1;
    }
  }

  console.log(
    `Added ${addedCollections} gallery collections and ${addedPhotos} approved photos.`,
  );
} finally {
  await client.close();
}
