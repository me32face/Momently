import crypto from 'node:crypto';
import { LIMITS } from '@/lib/constants';

const SCRYPT_KEYLEN = 64;

/**
 * Hashes a passcode using Node's scrypt with a unique random 16-byte salt.
 * Stored format: `scrypt:<saltHex>:<hashHex>`
 */
export function hashPasscode(passcode) {
  if (typeof passcode !== 'string' || passcode.length < LIMITS.MIN_PASSCODE_LENGTH) {
    throw new Error(`Passcode must be at least ${LIMITS.MIN_PASSCODE_LENGTH} characters.`);
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, SCRYPT_KEYLEN).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

/**
 * Constant-time verification against a stored scrypt hash.
 */
export function verifyPasscode(passcode, storedHash) {
  if (typeof passcode !== 'string' || typeof storedHash !== 'string') {
    return false;
  }
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, originalHex] = parts;
  if (!salt || !originalHex) {
    return false;
  }
  try {
    const derived = crypto.scryptSync(passcode, salt, SCRYPT_KEYLEN);
    const original = Buffer.from(originalHex, 'hex');
    if (derived.length !== original.length) {
      return false;
    }
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}
