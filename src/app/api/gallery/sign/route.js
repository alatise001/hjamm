import { publicError } from '@/lib/errors';
import { issuePublicGallerySignature } from '@/lib/publicGalleryActions';
import { rejectInvalidOrigin } from '@/lib/requestOrigin';

export async function POST(request) {
  const invalidOrigin = rejectInvalidOrigin(request);
  if (invalidOrigin) return invalidOrigin;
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
