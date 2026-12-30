const TARGET_MAX_BYTES = Math.floor(1.85 * 1024 * 1024); // safely under 2 MB
const HARD_MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED_INPUT_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

async function loadImageElement(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        source: img,
        width: img.naturalWidth,
        height: img.naturalHeight,
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read that image file.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Compresses a JPEG/PNG/WebP image in the browser to strictly under 2 MB.
 * Returns { blob, fileName, width, height, bytes, mimeType }.
 */
export async function compressImageFile(file) {
  if (!file || !ALLOWED_INPUT_TYPES.has((file.type || '').toLowerCase())) {
    throw new Error('Please choose a JPEG, PNG, or WebP image.');
  }

  const loaded = await loadImageElement(file);

  try {
    const dimensionSteps = [1600, 1360, 1120, 960, 800];
    const qualitySteps = [0.84, 0.76, 0.68, 0.58, 0.48];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      throw new Error('Your browser does not support image compression.');
    }

    const baseName = (file.name || 'photo').replace(/\.[^.]+$/, '').slice(0, 48) || 'photo';

    for (const maxDim of dimensionSteps) {
      const scale = Math.min(1, maxDim / Math.max(loaded.width, loaded.height));
      const width = Math.max(1, Math.round(loaded.width * scale));
      const height = Math.max(1, Math.round(loaded.height * scale));

      canvas.width = width;
      canvas.height = height;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(loaded.source, 0, 0, width, height);

      for (const quality of qualitySteps) {
        let blob = await canvasToBlob(canvas, 'image/webp', quality);
        let mimeType = 'image/webp';
        let ext = 'webp';

        // Fallback if browser doesn't encode WebP
        if (!blob || blob.type !== 'image/webp') {
          blob = await canvasToBlob(canvas, 'image/jpeg', quality);
          mimeType = 'image/jpeg';
          ext = 'jpg';
        }

        if (blob && blob.size <= TARGET_MAX_BYTES) {
          return {
            blob,
            fileName: `${baseName}.${ext}`,
            width,
            height,
            bytes: blob.size,
            mimeType,
          };
        }
      }
    }

    // Final safety check
    const lastBlob = await canvasToBlob(canvas, 'image/jpeg', 0.42);
    if (lastBlob && lastBlob.size > 0 && lastBlob.size < HARD_MAX_BYTES) {
      return {
        blob: lastBlob,
        fileName: `${baseName}.jpg`,
        width: canvas.width,
        height: canvas.height,
        bytes: lastBlob.size,
        mimeType: 'image/jpeg',
      };
    }

    throw new Error('Could not compress this image under 2 MB. Please try a smaller photo.');
  } finally {
    loaded.cleanup();
  }
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
