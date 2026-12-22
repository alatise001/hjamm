import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { assertAdminSession } from '@/lib/auth';

export async function POST(request) {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const collectionId = formData.get('collectionId');

    if (!collectionId) {
      return NextResponse.json(
        { error: 'Collection ID is required' },
        { status: 400 },
      );
    }

    const collection = await db.orm.gallery_collections
      .where({ id: collectionId, deletedAt: null })
      .first();

    if (!collection) {
      return NextResponse.json(
        { error: 'Collection not found' },
        { status: 404 },
      );
    }

    const files = formData.getAll('files');
    const captions = {};

    for (const [key, value] of formData.entries()) {
      if (key.startsWith('captions[')) {
        const index = key.match(/captions\[(\d+)\]/);
        if (index) {
          captions[index[1]] = value;
        }
      }
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 },
      );
    }

    const maxOrder = await db.orm.gallery_photos
      .where({ collectionId, deletedAt: null })
      .orderBy({ displayOrder: -1 })
      .first();

    let nextOrder = (maxOrder?.displayOrder || 0) + 1;

    const createdPhotos = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const caption = captions[i] || '';

      const photo = await db.orm.gallery_photos.create({
        data: {
          collectionId,
          title: file.name.replace(/\.[^/.]+$/, ''),
          caption,
          imageUrl: `/uploads/gallery/${file.name}`,
          displayOrder: nextOrder++,
          status: collection.status === 'PUBLISHED' ? 'PUBLISHED' : 'DRAFT',
        },
      });

      createdPhotos.push(photo);
    }

    return NextResponse.json({ photos: createdPhotos });
  } catch (error) {
    console.error('Bulk upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload photos' },
      { status: 500 },
    );
  }
}
