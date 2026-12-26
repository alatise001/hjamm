import { issueMinistryImageSignature } from '@/lib/adminMinistryImageActions';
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
    const signature = await issueMinistryImageSignature({ ministryId: id });
    return Response.json({ ok: true, ...signature });
  } catch (error) {
    const result = publicError(error);
    return Response.json(result, { status: result.code === 'CONFLICT' ? 409 : 400 });
  }
}
