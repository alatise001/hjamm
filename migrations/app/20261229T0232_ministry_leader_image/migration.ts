#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/549b26a69d77ae3f5a1b33d71bbb61cb8d864d5b502894b84bcead02740d47bf/contract';
import startContract from '../../snapshots/549b26a69d77ae3f5a1b33d71bbb61cb8d864d5b502894b84bcead02740d47bf/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d77ab50c8c4353172cf06657816dd9f05a3dabc0e5c70a6cc4c69996c83e476c/contract';
import endContract from '../../snapshots/d77ab50c8c4353172cf06657816dd9f05a3dabc0e5c70a6cc4c69996c83e476c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, collMod } from '@prisma/orm-mongo/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      collMod(
        'ministries',
        {
          validator: {
            $jsonSchema: {
              additionalProperties: false,
              bsonType: 'object',
              properties: {
                _id: { bsonType: 'objectId' },
                contactEmail: { bsonType: ['null', 'string'] },
                contactPhone: { bsonType: ['null', 'string'] },
                coordinatorImagePublicId: { bsonType: ['null', 'string'] },
                coordinatorImageUrl: { bsonType: ['null', 'string'] },
                coordinatorName: { bsonType: ['null', 'string'] },
                createdAt: { bsonType: 'date' },
                deletedAt: { bsonType: ['null', 'date'] },
                description: { bsonType: 'string' },
                imagePublicId: { bsonType: ['null', 'string'] },
                imageUrl: { bsonType: ['null', 'string'] },
                isVisible: { bsonType: 'bool' },
                meetingSchedule: { bsonType: ['null', 'string'] },
                name: { bsonType: 'string' },
                slug: { bsonType: 'string' },
                sortOrder: { bsonType: 'int' },
                updatedAt: { bsonType: 'date' },
              },
              required: [
                '_id',
                'createdAt',
                'description',
                'isVisible',
                'name',
                'slug',
                'sortOrder',
                'updatedAt',
              ],
            },
          },
          validationLevel: 'strict',
          validationAction: 'error',
        },
        {
          id: 'validator.ministries.update',
          label:
            'Update validator on ministries (added: coordinatorImagePublicId, coordinatorImageUrl)',
          operationClass: 'widening',
          checkDocuments: true,
        },
      ),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
