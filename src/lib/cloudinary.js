import { v2 as cloudinary } from 'cloudinary';

let isConfigured = false;

function ensureConfigured() {
  if (isConfigured) return;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary environment variables are not fully configured.');
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  isConfigured = true;
}

/**
 * Uploads a validated image buffer as a PRIVATE (`authenticated`) Cloudinary asset.
 * Never returns or persists a public delivery URL.
 */
export function uploadPrivatePhotoBuffer(buffer, { folder = 'momently/pages', publicId } = {}) {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: 'image',
        type: 'authenticated',
        overwrite: false,
        invalidate: false,
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve({
          cloudinaryPublicId: result.public_id,
          resourceType: 'image',
          width: result.width,
          height: result.height,
          bytes: result.bytes,
          format: result.format,
        });
      }
    );

    stream.end(buffer);
  });
}

/**
 * Fetches private photo bytes server-side so our protected route can STREAM them
 * directly to authorized recipients without ever redirecting to or exposing a
 * Cloudinary URL.
 */
export async function fetchPrivatePhotoResponse(publicId, { format } = {}) {
  ensureConfigured();

  const expiresAt = Math.floor(Date.now() / 1000) + 60;
  const signedDownloadUrl = cloudinary.utils.private_download_url(publicId, format || 'webp', {
    resource_type: 'image',
    type: 'authenticated',
    expires_at: expiresAt,
  });

  const response = await fetch(signedDownloadUrl, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Failed to retrieve private photo stream (${response.status}).`);
  }

  return response;
}

/**
 * Permanently deletes one or more private Cloudinary assets.
 */
export async function deletePrivatePhotos(publicIds) {
  if (!Array.isArray(publicIds) || publicIds.length === 0) {
    return { deletedCount: 0 };
  }

  ensureConfigured();

  const uniqueIds = [...new Set(publicIds.filter(Boolean))];
  if (uniqueIds.length === 0) {
    return { deletedCount: 0 };
  }

  const chunkSize = 100;
  let deletedCount = 0;

  for (let i = 0; i < uniqueIds.length; i += chunkSize) {
    const batch = uniqueIds.slice(i, i + chunkSize);
    const result = await cloudinary.api.delete_resources(batch, {
      resource_type: 'image',
      type: 'authenticated',
      invalidate: true,
    });
    if (result && result.deleted) {
      deletedCount += Object.values(result.deleted).filter((val) => val === 'deleted').length;
    }
  }

  return { deletedCount };
}
