import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { assertAdminSession } from '@/lib/auth';
import { updateGalleryPhoto, deleteGalleryPhoto } from '@/lib/adminGallery';

export async function PATCH(request, { params }) {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { caption, sortOrder } = body;

    const result = await updateGalleryPhoto(id, { caption, sortOrder });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Update photo error:', error);
    return NextResponse.json(
      { error: 'Failed to update photo' },
      { status: 500 },
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;

    const result = await deleteGalleryPhoto(id);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Delete photo error:', error);
    return NextResponse.json(
      { error: 'Failed to delete photo' },
      { status: 500 },
    );
  }
}
