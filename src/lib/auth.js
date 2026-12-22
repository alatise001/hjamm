import { cookies } from 'next/headers';
import jwt from 'jsonwebtoken';

export async function assertAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get('admin_session')?.value;

  if (!token) {
    throw new Error('Admin session required');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET || 'hjamm-dev-secret');
  } catch {
    throw new Error('Invalid admin session');
  }

  if (payload.role !== 'ADMIN' && payload.role !== 'EDITOR') {
    throw new Error('Forbidden');
  }

  return payload;
}
