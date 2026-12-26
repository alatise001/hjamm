import { issueContentImageSignature } from '@/lib/adminContentImageActions';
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
    return Response.json({
      ok: true,
      ...(await issueContentImageSignature({ kind: body.kind })),
    });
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
