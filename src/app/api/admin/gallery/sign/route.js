import { issueGallerySignature } from '@/lib/adminGalleryActions';
import { publicError } from '@/lib/errors';
import { rejectInvalidOrigin } from '@/lib/requestOrigin';

export async function POST(request) {
  const invalidOrigin = rejectInvalidOrigin(request);
  if (invalidOrigin) return invalidOrigin;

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
