import { SignJWT, jwtVerify } from 'jose';

const ALGORITHM = 'HS256';
const TOKEN_VERSION_CLAIM = 'v';
const SUBJECT_CLAIM = 'sub';

export function signToken({ email, tokenVersion, secret, expiresInSeconds }) {
  if (typeof email !== 'string' || !email) throw new Error('Invalid email.');
  if (typeof secret !== 'string' || !secret) throw new Error('Invalid secret.');
  const secretKey = new TextEncoder().encode(secret);
  return new SignJWT({ [SUBJECT_CLAIM]: email, [TOKEN_VERSION_CLAIM]: tokenVersion ?? 0 })
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + expiresInSeconds)
    .sign(secretKey);
}

export async function verifyToken({ token, secret }) {
  if (typeof token !== 'string' || !token) throw new Error('Invalid token.');
  if (typeof secret !== 'string' || !secret) throw new Error('Invalid secret.');
  const secretKey = new TextEncoder().encode(secret);
  const { payload } = await jwtVerify(token, secretKey, {
    algorithms: [ALGORITHM],
  });
  return {
    email: String(payload[SUBJECT_CLAIM] ?? ''),
    tokenVersion: Number(payload[TOKEN_VERSION_CLAIM] ?? 0),
  };
}
