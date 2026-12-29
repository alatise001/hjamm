import { issueMinistryImageSignature } from '@/lib/adminMinistryImageActions';
import { publicError } from '@/lib/errors';
import { rejectInvalidOrigin } from '@/lib/requestOrigin';

export async function POST(request, { params }) {
  const { id } = await params;
  const invalidOrigin = rejectInvalidOrigin(request);
  if (invalidOrigin) return invalidOrigin;

  try {
    const signature = await issueMinistryImageSignature({ ministryId: id });
    return Response.json({ ok: true, ...signature });
  } catch (error) {
    const result = publicError(error);
    return Response.json(result, { status: result.code === 'CONFLICT' ? 409 : 400 });
  }
}
