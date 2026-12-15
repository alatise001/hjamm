import 'dotenv/config';
import mongo from '@prisma/orm-mongo/runtime';
import { contractFromJson } from '@prisma/orm-mongo/static';
import type { Contract } from './contract.d.js';
import contractJson from './contract.json' with { type: 'json' };

export const contract = contractFromJson<Contract>(contractJson);

const databaseUrl = process.env['DATABASE_URL'];

if (!databaseUrl) {
  throw new Error('DATABASE_URL is required');
}

const databaseName = new URL(databaseUrl).pathname.slice(1).split('/')[0];

if (!databaseName) {
  throw new Error('DATABASE_URL must include a database name');
}

export const db = mongo({
  contract,
  binding: {
    kind: 'url',
    url: databaseUrl,
    dbName: decodeURIComponent(databaseName),
  },
});
