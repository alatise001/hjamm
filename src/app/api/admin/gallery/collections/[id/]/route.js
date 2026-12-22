import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { assertAdminSession } from '@/lib/auth';
import { updateGalleryCollection } from '@/lib/adminGallery';

export async function PATCH(request, { params }) {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { title, description, isPublished, sortOrder } = body;

    const result = await updateGalleryCollection(id, {
      title,
      description,
      isPublished,
      sortOrder,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Update collection error:', error);
    return NextResponse.json(
      { error: 'Failed to update collection' },
      { status: 500 },
    );
  }
}
