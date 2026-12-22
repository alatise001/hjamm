import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { assertAdminSession } from '@/lib/auth';
import { approveSubmittedPhoto } from '@/lib/adminGallery';

export async function POST(request, { params }) {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { collectionId, caption } = body;

    if (!collectionId) {
      return NextResponse.json(
        { error: 'Collection is required' },
        { status: 400 },
      );
    }

    const result = await approveSubmittedPhoto(id, { collectionId, caption });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Approve photo error:', error);
    return NextResponse.json(
      { error: 'Failed to approve photo' },
      { status: 500 },
    );
  }
}
