import { NextResponse } from 'next/server';
import { db } from '@/prisma/db';
import { assertAdminSession } from '@/lib/auth';
import { rejectSubmittedPhoto } from '@/lib/adminGallery';

export async function POST(request, { params }) {
  try {
    await assertAdminSession();
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;

    const result = await rejectSubmittedPhoto(id);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Reject photo error:', error);
    return NextResponse.json(
      { error: 'Failed to reject photo' },
      { status: 500 },
    );
  }
}
