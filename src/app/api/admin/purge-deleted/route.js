import { purgeExpiredDeletedRecords } from '@/lib/data/admin/deleted';
import { getCronSecret } from '@/lib/env';
import { publicError } from '@/lib/errors';

export async function POST(request) {
  try {
    const authorization = request.headers.get('authorization');
    if (authorization !== `Bearer ${getCronSecret()}`) {
      return Response.json(
        { ok: false, message: 'Unauthorized.', code: 'UNAUTHORIZED' },
        { status: 401 },
      );
    }
    const result = await purgeExpiredDeletedRecords();
    return Response.json({ ok: true, ...result });
  } catch (error) {
    const result = publicError(error);
    return Response.json(result, { status: 500 });
  }
}
