#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/5f48fd000636a65034944f56669c04c903255c47113adf4b0681e8b6288958f8/contract';
import startContract from '../../snapshots/5f48fd000636a65034944f56669c04c903255c47113adf4b0681e8b6288958f8/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/da2c6676b1975172e902a4b92abde7f1ee25b7f456b1ccdedc54ae7a238c8a9e/contract';
import endContract from '../../snapshots/da2c6676b1975172e902a4b92abde7f1ee25b7f456b1ccdedc54ae7a238c8a9e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, collMod } from '@prisma/orm-mongo/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      collMod(
        'events',
        {
          validator: {
            $jsonSchema: {
              additionalProperties: false,
              bsonType: 'object',
              properties: {
                _id: { bsonType: 'objectId' },
                bannerImageUrl: { bsonType: ['null', 'string'] },
                bannerPublicId: { bsonType: ['null', 'string'] },
                capacity: { bsonType: ['null', 'int'] },
                category: {
                  bsonType: 'string',
                  enum: ['WORKSHOP', 'RETREAT', 'CONVENTION', 'YOUTH', 'LITURGICAL', 'PRAYER'],
                },
                createdAt: { bsonType: 'date' },
                currency: { bsonType: 'string' },
                deletedAt: { bsonType: ['null', 'date'] },
                description: { bsonType: 'string' },
                endDate: { bsonType: ['null', 'date'] },
                fee: { bsonType: ['null', 'double'] },
                publishedAt: { bsonType: ['null', 'date'] },
                registrationUrl: { bsonType: ['null', 'string'] },
                slug: { bsonType: 'string' },
                startDate: { bsonType: 'date' },
                status: { bsonType: 'string', enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'] },
                summary: { bsonType: ['null', 'string'] },
                title: { bsonType: 'string' },
                updatedAt: { bsonType: 'date' },
                venue: { bsonType: ['null', 'string'] },
              },
              required: [
                '_id',
                'category',
                'createdAt',
                'currency',
                'description',
                'slug',
                'startDate',
                'status',
                'title',
                'updatedAt',
              ],
            },
          },
          validationLevel: 'strict',
          validationAction: 'error',
        },
        {
          id: 'validator.events.update',
          label: 'Update validator on events (added: bannerPublicId)',
          operationClass: 'widening',
          checkDocuments: true,
        },
      ),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
