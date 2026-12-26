import 'dotenv/config';

import { Double, MongoClient, ObjectId } from 'mongodb';

const books = [
  {
    title: 'The Warrior’s Weapon',
    slug: 'the-warriors-weapon',
    author: 'DR. UWAKWE C. CHUKWU',
    price: new Double(8.59),
    currency: 'USD',
    coverImageUrl: '/books/1.jpg',
    description: 'A spiritual resource for prayer, warfare, and Christian growth.',
    purchaseUrl: 'https://www.amazon.com/dp/B08795NW11',
    sortOrder: 1,
  },
  {
    title: 'The Invisible War - Vol 1',
    slug: 'the-invisible-war-vol-1',
    author: 'DR. UWAKWE C. CHUKWU',
    price: new Double(19.98),
    currency: 'USD',
    coverImageUrl: '/books/2.png',
    description: 'The first volume in a series on spiritual warfare and victory in Christ.',
    purchaseUrl: 'https://www.amazon.com/dp/1646063333',
    sortOrder: 2,
  },
  {
    title: 'The Invisible War - Vol 2',
    slug: 'the-invisible-war-vol-2',
    author: 'DR. UWAKWE C. CHUKWU',
    price: new Double(19.98),
    currency: 'USD',
    coverImageUrl: '/books/3.jpg',
    description: 'The second volume in a series on spiritual warfare and victory in Christ.',
    purchaseUrl: 'https://www.amazon.com/dp/1646063341',
    sortOrder: 3,
  },
  {
    title: 'War Against Python & Snake Spirit',
    slug: 'war-against-python-snake-spirit',
    author: 'DR. UWAKWE C. CHUKWU',
    price: new Double(24),
    currency: 'USD',
    coverImageUrl: '/books/4.png',
    description:
      'A guide to understanding spiritual bondage and engaging it through knowledge of the enemy and warfare prayer.',
    purchaseUrl: 'https://www.amazon.com/dp/B07F5WGRDM',
    sortOrder: 4,
  },
];

const team = [
  ['Bro. Uwakwe Chukwu', 'Vision Bearer', '/ministers/1.jpg'],
  ['Sis. Chinyere Uwakwe', 'Co Vision Bearer', '/ministers/2.png'],
  ['Rev Fr. Cletus Imo', 'Spiritual Director', '/ministers/3.png'],
  ['Bro. Dr Cally Nwanyanwu', 'BOD Chairman', '/ministers/4.png'],
  ['Sis. Assumpta Lange', 'Program Director', '/ministers/5.png'],
  ['Bro. Valentine Mbinglo', 'National Retreat Chairman', '/ministers/6.png'],
  ['Bro. Kingsley', 'HJM Think Tank Lead', '/ministers/7.png'],
  ['Sis. Chinwe Ejikeme', 'Finance Director', '/ministers/8.png'],
  ['Sis. Kelechi Amaechi', 'Singing Ministry Leader', '/ministers/9.png'],
  ['Sis. Josephine Balima', 'Intercessory Lead', '/ministers/10.png'],
  ['Bro. Emmanuel', 'Technology Lead', '/ministers/11.png'],
].map(([name, title, photoUrl], index) => ({
  name,
  title,
  photoUrl,
  bio: null,
  sortOrder: index + 1,
}));

const testimonials = [
  {
    authorName: 'Chike S.',
    authorRole: 'Devoted Member',
    quote:
      'Being homebound due to illness, HJAMM became my spiritual lifeline. The Rosary sessions make me feel like I am kneeling right in the chapel with everyone else.',
    sortOrder: 1,
  },
  {
    authorName: 'Fisayo M.',
    authorRole: 'Ministry Volunteer',
    quote:
      "The healing ministry has transformed my family life. Fr. Thomas's teachings on the Sacred Hearts helped me find peace I never thought possible.",
    sortOrder: 2,
  },
  {
    authorName: 'David L.',
    authorRole: 'Global Supporter',
    quote:
      'In the middle of my busy workday, the Mid-day Angelus brings me back to what matters. This community is a true blessing in the digital world.',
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
  let addedBooks = 0;
  let addedTeam = 0;
  let addedTestimonials = 0;

  for (const book of books) {
    const collection = db.collection('books');
    if (!(await collection.findOne({ slug: book.slug, deletedAt: null }))) {
      await collection.insertOne({
        _id: new ObjectId(),
        ...book,
        isVisible: true,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      });
      addedBooks += 1;
    }
  }

  for (const member of team) {
    const collection = db.collection('team_members');
    if (!(await collection.findOne({ name: member.name, deletedAt: null }))) {
      await collection.insertOne({
        _id: new ObjectId(),
        ...member,
        isVisible: true,
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      });
      addedTeam += 1;
    }
  }

  for (const testimonial of testimonials) {
    const collection = db.collection('testimonials');
    if (
      !(await collection.findOne({
        authorName: testimonial.authorName,
        deletedAt: null,
      }))
    ) {
      await collection.insertOne({
        _id: new ObjectId(),
        ...testimonial,
        status: 'APPROVED',
        deletedAt: null,
        createdAt: now,
        updatedAt: now,
      });
      addedTestimonials += 1;
    }
  }

  console.log(
    `Added ${addedBooks} books, ${addedTeam} team profiles, and ${addedTestimonials} testimonials.`,
  );
} finally {
  await client.close();
}
