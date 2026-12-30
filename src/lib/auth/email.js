import crypto from 'node:crypto';

/**
 * Checks whether an email matches process.env.ADMIN_EMAIL.
 * Safe against missing env values, casing differences, and timing leaks.
 */
export function isAdminEmail(email) {
  const configured = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const candidate = (email || '').trim().toLowerCase();

  if (!configured || !candidate) {
    return false;
  }

  const a = Buffer.from(configured, 'utf8');
  const b = Buffer.from(candidate, 'utf8');

  if (a.length !== b.length) {
    return false;
  }

  return crypto.timingSafeEqual(a, b);
}

/**
 * Allows only relative in-app redirect targets starting with a single "/".
 */
export function sanitizeCallbackUrl(rawUrl, fallback = '/dashboard') {
  if (typeof rawUrl !== 'string' || rawUrl.length === 0) {
    return fallback;
  }
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  return trimmed;
}
