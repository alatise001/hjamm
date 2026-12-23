import dotenv from 'dotenv';
dotenv.config();
import bcrypt from 'bcryptjs';
import { MongoClient, ObjectId } from 'mongodb';

const REQUIRED_ENV = ['DATABASE_URL', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'];

function fail(message) {
  console.error(message);
  process.exit(1);
}

function validateEnv() {
  for (const name of REQUIRED_ENV) {
    if (!process.env[name]) {
      fail(`Missing required environment variable: ${name}`);
    }
  }
  if (Buffer.byteLength(process.env.JWT_SECRET, 'utf8') < 32) {
    fail('JWT_SECRET must be at least 32 bytes.');
  }
  try {
    new URL(process.env.DATABASE_URL);
  } catch {
    fail('DATABASE_URL is not a valid URL.');
  }
}

function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

async function main() {
  validateEnv();

  const email = String(process.env.ADMIN_EMAIL).trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD);

  if (!password || password.length < 8) {
    fail('ADMIN_PASSWORD must be at least 8 characters.');
  }

  const client = new MongoClient(process.env.DATABASE_URL);
  await client.connect();
  const db = client.db();

  try {
    const existing = await db.collection('users').findOne({ email });
    if (existing) {
      fail(`A user with email ${email} already exists.`);
    }

    const alreadyHasAdmin = await db.collection('users').countDocuments({ role: 'ADMIN' });
    if (alreadyHasAdmin > 0) {
      fail('An admin already exists. Refusing to create another.');
    }

    const passwordHash = await hashPassword(password);
    const now = new Date();
    const _id = new ObjectId();

    await db.collection('users').insertOne({
      _id,
      email,
      username: null,
      name: null,
      passwordHash,
      role: 'ADMIN',
      isActive: true,
      lastLoginAt: null,
      tokenVersion: 0,
      createdAt: now,
      updatedAt: now,
    });

    console.log(`First admin created: ${email}`);
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error('Bootstrap failed:', error.message);
  process.exit(1);
});
