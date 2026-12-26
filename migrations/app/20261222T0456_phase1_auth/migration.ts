#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5f48fd000636a65034944f56669c04c903255c47113adf4b0681e8b6288958f8/contract';
import endContract from '../../snapshots/5f48fd000636a65034944f56669c04c903255c47113adf4b0681e8b6288958f8/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/8dd8d96eb1289b4e804c2e3cc315a500de841d0bf6df39e0e09d37ca84f4328d/contract';
import startContract from '../../snapshots/8dd8d96eb1289b4e804c2e3cc315a500de841d0bf6df39e0e09d37ca84f4328d/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  collMod,
  createCollection,
  createIndex,
} from '@prisma/orm-mongo/migration';

class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      createCollection('rate_limits', {
        validator: {
          $jsonSchema: {
            additionalProperties: false,
            bsonType: 'object',
            properties: {
              _id: { bsonType: 'objectId' },
              count: { bsonType: 'int' },
              identifier: { bsonType: 'string' },
              updatedAt: { bsonType: 'date' },
              windowStart: { bsonType: 'date' },
            },
            required: ['_id', 'count', 'identifier', 'updatedAt', 'windowStart'],
          },
        },
        validationLevel: 'strict',
        validationAction: 'error',
      }),
      createIndex('rate_limits', [{ direction: 1, field: 'identifier' }], {
        name: 'identifier_1',
        unique: true,
      }),
      collMod(
        'users',
        {
          validator: {
            $jsonSchema: {
              additionalProperties: false,
              bsonType: 'object',
              properties: {
                _id: { bsonType: 'objectId' },
                createdAt: { bsonType: 'date' },
                email: { bsonType: 'string' },
                isActive: { bsonType: 'bool' },
                lastLoginAt: { bsonType: ['null', 'date'] },
                name: { bsonType: ['null', 'string'] },
                passwordHash: { bsonType: 'string' },
                role: { bsonType: 'string', enum: ['ADMIN', 'EDITOR'] },
                tokenVersion: { bsonType: ['null', 'int'] },
                updatedAt: { bsonType: 'date' },
                username: { bsonType: ['null', 'string'] },
              },
              required: [
                '_id',
                'createdAt',
                'email',
                'isActive',
                'passwordHash',
                'role',
                'updatedAt',
              ],
            },
          },
          validationLevel: 'strict',
          validationAction: 'error',
        },
        {
          id: 'validator.users.update',
          label: 'Update validator on users (added: tokenVersion)',
          operationClass: 'widening',
          checkDocuments: true,
        },
      ),
    ];
  }
}

export default M;
MigrationCLI.run(import.meta.url, M);
