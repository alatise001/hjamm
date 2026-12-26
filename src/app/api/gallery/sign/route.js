import { issuePublicGallerySignature } from '@/lib/publicGalleryActions';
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
    return Response.json({
      ok: true,
      ...(await issuePublicGallerySignature()),
    });
  } catch (error) {
    const result = publicError(error);
    return Response.json(result, {
      status: result.code === 'RATE_LIMITED' ? 429 : 400,
    });
  }
}
