const { MongoClient, ObjectId } = require('mongodb');

const client = new MongoClient(process.env.DATABASE_URL);
await client.connect();
const result = await client
  .db('hjamm')
  .collection('team_members')
  .insertOne({
    _id: new ObjectId(),
    name: 'Sister Maria Goretti',
    title: 'Ministry leadership',
    bio: null,
    photoUrl: null,
    sortOrder: 1,
    isVisible: true,
    deletedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
await client.close();
console.log(result.insertedId.toString());