import { issueBannerSignature } from '@/lib/adminBannerActions';

export async function POST(request, { params }) {
  const { id } = await params;
  try {
    const result = await issueBannerSignature({ eventId: id });
    return Response.json(result);
  } catch (error) {
    return Response.json({ ok: false, message: error.message || 'Something went wrong.' }, { status: 400 });
  }
}
