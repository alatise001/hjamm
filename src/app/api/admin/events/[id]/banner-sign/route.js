import { issueBannerSignature } from '@/lib/adminBannerActions';
import { getCoreEnv } from '@/lib/env';
import { publicError } from '@/lib/errors';

export async function POST(request, { params }) {
  const { id } = await params;
  const origin = request.headers.get('origin');
  const allowedOrigin = getCoreEnv().APP_URL.replace(/\/$/, '');
  if (!origin || origin !== allowedOrigin) {
    return Response.json(
      { ok: false, message: 'Invalid request origin.', code: 'FORBIDDEN' },
      { status: 403 },
    );
  }

  try {
    const result = await issueBannerSignature({ eventId: id });
    return Response.json({ ok: true, ...result });
  } catch (error) {
    const result = publicError(error);
    const status =
      result.code === 'UNAUTHORIZED'
        ? 401
        : result.code === 'FORBIDDEN'
          ? 403
          : 400;
    return Response.json(result, { status });
  }
}
