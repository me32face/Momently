import { LIMITS } from '@/lib/constants';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

/**
 * Detects real image format from file magic bytes (never trusts Content-Type alone).
 */
export function detectImageFormat(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { format: 'jpeg', mime: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { format: 'png', mime: 'image/png' };
  }

  // WebP: RIFF....WEBP
  const riff = buffer.toString('ascii', 0, 4);
  const webp = buffer.toString('ascii', 8, 12);
  if (riff === 'RIFF' && webp === 'WEBP') {
    return { format: 'webp', mime: 'image/webp' };
  }

  return null;
}

/**
 * Server-side validation for a single uploaded image file.
 */
export function validateImageUpload({ buffer, declaredType }) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return { ok: false, error: 'Image file is empty.' };
  }

  if (buffer.length > LIMITS.MAX_PHOTO_BYTES) {
    return {
      ok: false,
      error: 'Image must be under 2 MB after compression.',
    };
  }

  if (declaredType && !ALLOWED_MIME_TYPES.has(declaredType.toLowerCase())) {
    return {
      ok: false,
      error: 'Only JPEG, PNG, and WebP images are allowed.',
    };
  }

  const detected = detectImageFormat(buffer);
  if (!detected) {
    return {
      ok: false,
      error: 'File content is not a valid JPEG, PNG, or WebP image.',
    };
  }

  return { ok: true, ...detected };
}
