import { SignJWT, jwtVerify } from 'jose';

const ALGORITHM = 'HS256';
const TOKEN_VERSION_CLAIM = 'v';
const SUBJECT_CLAIM = 'sub';
const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

export function signToken({ userId, tokenVersion, secret, expiresInSeconds }) {
  if (typeof userId !== 'string' || !userId) throw new Error('Invalid user id.');
  if (typeof secret !== 'string' || !secret) throw new Error('Invalid secret.');
  const secretKey = new TextEncoder().encode(secret);
  return new SignJWT({ [TOKEN_VERSION_CLAIM]: tokenVersion ?? 0 })
    .setSubject(userId)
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
  const subject = String(payload[SUBJECT_CLAIM] ?? '');
  return {
    userId: OBJECT_ID_PATTERN.test(subject) ? subject : '',
    legacyEmail: OBJECT_ID_PATTERN.test(subject) ? '' : subject,
    tokenVersion: Number(payload[TOKEN_VERSION_CLAIM] ?? 0),
  };
}
