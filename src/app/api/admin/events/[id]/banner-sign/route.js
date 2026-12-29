import { issueBannerSignature } from '@/lib/adminBannerActions';
import { publicError } from '@/lib/errors';
import { rejectInvalidOrigin } from '@/lib/requestOrigin';

export async function POST(request, { params }) {
  const { id } = await params;
  const invalidOrigin = rejectInvalidOrigin(request);
  if (invalidOrigin) return invalidOrigin;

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
