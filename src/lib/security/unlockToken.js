import crypto from 'node:crypto';

const UNLOCK_TTL_SECONDS = 60 * 60 * 12; // 12 hours
const COOKIE_PREFIX = 'mm_u_';

function getSigningKey() {
  const baseSecret = process.env.AUTH_SECRET;
  if (!baseSecret) {
    throw new Error('AUTH_SECRET is not configured.');
  }
  return crypto
    .createHmac('sha256', baseSecret)
    .update('momently-unlock-token-v1')
    .digest();
}

export function getUnlockCookieName(slug) {
  const safeSlug = String(slug || '').replace(/[^a-zA-Z0-9_-]/g, '');
  return `${COOKIE_PREFIX}${safeSlug}`;
}

export function createUnlockToken({ slug, pageId, accessVersion }) {
  const payload = {
    s: String(slug),
    p: String(pageId),
    v: Number(accessVersion) || 1,
    exp: Math.floor(Date.now() / 1000) + UNLOCK_TTL_SECONDS,
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningKey())
    .update(payloadB64)
    .digest('base64url');

  return `${payloadB64}.${sig}`;
}

export function verifyUnlockToken(token, { slug, pageId, accessVersion }) {
  if (typeof token !== 'string' || !token.includes('.')) {
    return false;
  }

  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  try {
    const expectedSig = crypto
      .createHmac('sha256', getSigningKey())
      .update(payloadB64)
      .digest();
    const actualSig = Buffer.from(sigB64, 'base64url');

    if (expectedSig.length !== actualSig.length) {
      return false;
    }
    if (!crypto.timingSafeEqual(expectedSig, actualSig)) {
      return false;
    }

    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    const nowSec = Math.floor(Date.now() / 1000);

    if (!payload || typeof payload.exp !== 'number' || payload.exp <= nowSec) {
      return false;
    }
    if (payload.s !== String(slug)) return false;
    if (payload.p !== String(pageId)) return false;
    if (Number(payload.v) !== (Number(accessVersion) || 1)) return false;

    return true;
  } catch {
    return false;
  }
}

export function getUnlockCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: UNLOCK_TTL_SECONDS,
  };
}
