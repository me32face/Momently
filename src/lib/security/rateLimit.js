import crypto from 'node:crypto';
import { LIMITS } from '@/lib/constants';
import { PasscodeAttempt } from '@/models/PasscodeAttempt';

export function hashClientIp(rawIp) {
  const secret = process.env.AUTH_SECRET || 'momently-ip-salt';
  const normalized = (rawIp || 'unknown').split(',')[0].trim() || 'unknown';
  return crypto.createHmac('sha256', secret).update(normalized).digest('hex').slice(0, 32);
}

export function getClientIpFromRequest(request) {
  return (
    request.headers.get('x-forwarded-for') ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

function getWindowMs() {
  return LIMITS.PASSCODE_WINDOW_MINUTES * 60 * 1000;
}

/**
 * Checks whether either the per-IP-per-page or per-page passcode attempt limit
 * is currently locked.
 */
export async function checkPasscodeRateLimit(pageId, ipHash) {
  const now = new Date();
  const ipPageKey = `ip:${pageId}:${ipHash}`;
  const pageKey = `page:${pageId}`;

  const docs = await PasscodeAttempt.find({
    key: { $in: [ipPageKey, pageKey] },
  }).lean();

  let maxLockedUntil = null;
  for (const doc of docs) {
    if (doc.lockedUntil && new Date(doc.lockedUntil).getTime() > now.getTime()) {
      const lockTime = new Date(doc.lockedUntil);
      if (!maxLockedUntil || lockTime.getTime() > maxLockedUntil.getTime()) {
        maxLockedUntil = lockTime;
      }
    }
  }

  if (maxLockedUntil) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((maxLockedUntil.getTime() - now.getTime()) / 1000)
    );
    return { allowed: false, retryAfterSec };
  }

  return { allowed: true, retryAfterSec: 0 };
}

/**
 * Increments both per-IP-per-page and per-page failed attempt counters.
 * Locks the bucket once its threshold is reached.
 */
export async function recordFailedPasscodeAttempt(pageId, ipHash) {
  const now = new Date();
  const windowMs = getWindowMs();
  const expiresAt = new Date(now.getTime() + windowMs);

  const buckets = [
    {
      key: `ip:${pageId}:${ipHash}`,
      scope: 'ip_page',
      maxAttempts: LIMITS.PASSCODE_MAX_ATTEMPTS_PER_IP_PAGE,
    },
    {
      key: `page:${pageId}`,
      scope: 'page',
      maxAttempts: LIMITS.PASSCODE_MAX_ATTEMPTS_PER_PAGE,
    },
  ];

  let lockedUntil = null;

  for (const bucket of buckets) {
    const existing = await PasscodeAttempt.findOne({ key: bucket.key }).lean();
    const expired = !existing || new Date(existing.expiresAt).getTime() <= now.getTime();
    const nextAttempts = expired ? 1 : existing.attempts + 1;
    const shouldLock = nextAttempts >= bucket.maxAttempts;
    const bucketLockUntil = shouldLock ? new Date(now.getTime() + windowMs) : null;

    await PasscodeAttempt.findOneAndUpdate(
      { key: bucket.key },
      {
        $set: {
          pageId,
          scope: bucket.scope,
          attempts: nextAttempts,
          lockedUntil: bucketLockUntil,
          expiresAt: bucketLockUntil || expiresAt,
        },
      },
      { upsert: true, new: true }
    );

    if (bucketLockUntil && (!lockedUntil || bucketLockUntil > lockedUntil)) {
      lockedUntil = bucketLockUntil;
    }
  }

  if (lockedUntil) {
    return {
      locked: true,
      retryAfterSec: Math.max(1, Math.ceil((lockedUntil.getTime() - now.getTime()) / 1000)),
    };
  }

  return { locked: false, retryAfterSec: 0 };
}

/**
 * Clears only the per-IP counter after a successful unlock (preserving global page abuse count).
 */
export async function clearIpPasscodeAttempts(pageId, ipHash) {
  const ipPageKey = `ip:${pageId}:${ipHash}`;
  await PasscodeAttempt.deleteOne({ key: ipPageKey });
}

/**
 * Simple helper to verify if a page is still gated by its UTC reveal countdown.
 */
export function isBeforeRevealTime(page) {
  if (!page?.showCountdown || !page?.revealAt) {
    return false;
  }
  const revealMs = new Date(page.revealAt).getTime();
  if (Number.isNaN(revealMs)) return false;
  return revealMs > Date.now();
}
