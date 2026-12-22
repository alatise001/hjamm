import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { assertAdminSession } from '@/lib/auth';

export async function GET(request) {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const simple = searchParams.get('simple');

  const collections = await db.orm.gallery_collections
    .where({ deletedAt: null })
    .orderBy({ displayOrder: 1 })
    .all();

  if (simple === 'true') {
    return NextResponse.json(
      collections.map((c) => ({ id: c.id, title: c.title })),
    );
  }

  return NextResponse.json(collections);
}

export async function POST(request) {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, description, displayOrder } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Collection name is required' },
        { status: 400 },
      );
    }

    const collections = await db.orm.gallery_collections
      .where({ deletedAt: null })
      .orderBy({ sortOrder: 1 })
      .all();

    let order = collections.length + 1;
    if (displayOrder && displayOrder !== 'auto') {
      order = Number(displayOrder);
      await db.orm.gallery_collections
        .where({ sortOrder: { gte: order }, deletedAt: null })
        .update({ sortOrder: { increment: 1 } });
    }

    const collection = await db.orm.gallery_collections.create({
      data: {
        title: name.trim(),
        description: description?.trim() || '',
        sortOrder: order,
        isPublished: false,
      },
    });

    return NextResponse.json({ id: collection.id, title: collection.title });
  } catch (error) {
    console.error('Create collection error:', error);
    return NextResponse.json(
      { error: 'Failed to create collection' },
      { status: 500 },
    );
  }
}
