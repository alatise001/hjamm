import { issueGallerySignature } from '@/lib/adminGalleryActions';
import { getCoreEnv } from '@/lib/env';
import { publicError } from '@/lib/errors';

export async function POST(request) {
  const origin = request.headers.get('origin');
  if (!origin || origin !== getCoreEnv().APP_URL.replace(/\/$/, '')) {
    return Response.json(
      { ok: false, message: 'Invalid request origin.', code: 'FORBIDDEN' },
      { status: 403 },
    );
  }

  try {
    const body = await request.json();
    const result = await issueGallerySignature({
      collectionId: body.collectionId,
    });
    return Response.json({ ok: true, ...result });
  } catch (error) {
    const result = publicError(error);
    return Response.json(result, {
      status:
        result.code === 'UNAUTHORIZED'
          ? 401
          : result.code === 'FORBIDDEN'
            ? 403
            : 400,
    });
  }
}
