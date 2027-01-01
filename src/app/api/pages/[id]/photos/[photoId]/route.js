import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { requireApiUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import {
  deletePrivatePhotos,
  fetchPrivatePhotoResponse,
  uploadPrivatePhotoBuffer,
} from '@/lib/cloudinary';
import { LIMITS } from '@/lib/constants';
import { validateImageUpload } from '@/lib/security/uploadCheck';
import { syncPagePhotoCount, syncUserStorageCounters } from '@/lib/storage/syncCounters';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';

const updatePhotoMetaSchema = z.object({
  caption: z.string().trim().max(LIMITS.MAX_CAPTION_LENGTH).optional(),
  milestoneDate: z.string().trim().max(40).optional(),
  order: z.number().int().min(0).max(50).optional(),
  selectedForHeart: z.boolean().optional(),
  photoRole: z.enum(['standard', 'first', 'secret', 'puzzle']).optional(),
});

export const runtime = 'nodejs';

const MIME_BY_FORMAT = {
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

async function loadOwnedPhoto(id, photoId, userId) {
  if (
    !mongoose.Types.ObjectId.isValid(id) ||
    !mongoose.Types.ObjectId.isValid(photoId)
  ) {
    return {
      photo: null,
      errorResponse: NextResponse.json({ error: 'Invalid ID.' }, { status: 400 }),
    };
  }

  const page = await Page.findById(id).select('_id ownerId').lean();
  if (!page) {
    return {
      photo: null,
      errorResponse: NextResponse.json({ error: 'Page not found.' }, { status: 404 }),
    };
  }

  if (page.ownerId.toString() !== userId) {
    return {
      photo: null,
      errorResponse: NextResponse.json({ error: 'Forbidden.' }, { status: 403 }),
    };
  }

  const photo = await Photo.findOne({ _id: photoId, pageId: page._id }).lean();
  if (!photo) {
    return {
      photo: null,
      errorResponse: NextResponse.json({ error: 'Photo not found.' }, { status: 404 }),
    };
  }

  return { photo, errorResponse: null };
}

/**
 * Owner-only private photo stream. Always streams bytes directly from Cloudinary;
 * never redirects to or exposes a Cloudinary URL.
 */
export async function GET(_request, { params }) {
  const { user, errorResponse: authError } = await requireApiUser();
  if (authError) return authError;

  const { id, photoId } = await params;

  try {
    await connectDB();
    const { photo, errorResponse } = await loadOwnedPhoto(id, photoId, user.id);
    if (errorResponse) return errorResponse;

    const upstream = await fetchPrivatePhotoResponse(photo.cloudinaryPublicId, {
      format: photo.format,
    });

    const contentType = MIME_BY_FORMAT[photo.format] || 'application/octet-stream';
    const contentLength = upstream.headers.get('content-length');
    const headers = {
      'Content-Type': contentType,
      // Short private browser cache only — never cached by shared proxies or CDNs.
      'Cache-Control': 'private, max-age=300, must-revalidate',
      Vary: 'Cookie',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    };
    if (contentLength) {
      headers['Content-Length'] = contentLength;
    }

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error('GET /api/pages/[id]/photos/[photoId] error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not load photo.' }, { status: 502 });
  }
}

export async function PATCH(request, { params }) {
  const { user, errorResponse: authError } = await requireApiUser();
  if (authError) return authError;

  const { id, photoId } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = updatePhotoMetaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please check photo caption details.' }, { status: 400 });
  }

  try {
    await connectDB();
    const { photo, errorResponse } = await loadOwnedPhoto(id, photoId, user.id);
    if (errorResponse) return errorResponse;

    const updates = {};
    if (parsed.data.caption !== undefined) updates.caption = parsed.data.caption;
    if (parsed.data.milestoneDate !== undefined) updates.milestoneDate = parsed.data.milestoneDate;
    if (parsed.data.order !== undefined) updates.order = parsed.data.order;

    if (parsed.data.selectedForHeart !== undefined) {
      if (parsed.data.selectedForHeart && !photo.selectedForHeart) {
        const selectedCount = await Photo.countDocuments({
          pageId: photo.pageId,
          selectedForHeart: true,
        });
        if (selectedCount >= LIMITS.HEART_COLLAGE_MAX_PHOTOS) {
          return NextResponse.json(
            {
              error: `You can choose up to ${LIMITS.HEART_COLLAGE_MAX_PHOTOS} photos for the heart collage.`,
            },
            { status: 400 }
          );
        }
      }
      updates.selectedForHeart = parsed.data.selectedForHeart;
    }

    if (parsed.data.photoRole !== undefined) {
      if (parsed.data.photoRole !== 'standard') {
        await Photo.updateMany(
          { pageId: photo.pageId, photoRole: parsed.data.photoRole, _id: { $ne: photo._id } },
          { $set: { photoRole: 'standard' } }
        );
      }
      updates.photoRole = parsed.data.photoRole;
    }

    const updated = await Photo.findByIdAndUpdate(
      photo._id,
      { $set: updates },
      { new: true }
    ).lean();

    return NextResponse.json({
      photo: {
        id: updated._id.toString(),
        caption: updated.caption || '',
        milestoneDate: updated.milestoneDate || '',
        order: updated.order,
        selectedForHeart: Boolean(updated.selectedForHeart),
        photoRole: updated.photoRole || 'standard',
      },
    });
  } catch (error) {
    console.error(
      'PATCH /api/pages/[id]/photos/[photoId] error:',
      error?.message || 'Unknown error'
    );
    return NextResponse.json({ error: 'Could not update photo details.' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const { user, errorResponse: authError } = await requireApiUser();
  if (authError) return authError;

  const { id, photoId } = await params;

  try {
    await connectDB();
    const { photo, errorResponse } = await loadOwnedPhoto(id, photoId, user.id);
    if (errorResponse) return errorResponse;

    await deletePrivatePhotos([photo.cloudinaryPublicId]);
    await Photo.deleteOne({ _id: photo._id });
    await Promise.all([
      syncPagePhotoCount(photo.pageId),
      syncUserStorageCounters(user.id),
    ]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      'DELETE /api/pages/[id]/photos/[photoId] error:',
      error?.message || 'Unknown error'
    );
    return NextResponse.json({ error: 'Could not delete photo.' }, { status: 500 });
  }
}

/**
 * Owner-only in-place photo replacement.
 * Works even when the page is already at its maximum photo limit, preserving order,
 * caption, milestoneDate, and heart-collage selection.
 */
export async function PUT(request, { params }) {
  const { user, errorResponse: authError } = await requireApiUser();
  if (authError) return authError;

  const { id, photoId } = await params;

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart form data.' }, { status: 400 });
  }

  const entries = formData.getAll('photo');
  if (entries.length !== 1) {
    return NextResponse.json(
      { error: 'Upload exactly one replacement photo.' },
      { status: 400 }
    );
  }

  const file = entries[0];
  if (!file || typeof file.arrayBuffer !== 'function') {
    return NextResponse.json({ error: 'Missing image file.' }, { status: 400 });
  }

  if (file.size > LIMITS.MAX_PHOTO_BYTES) {
    return NextResponse.json(
      { error: 'Image must be under 2 MB after compression.' },
      { status: 413 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const validation = validateImageUpload({
    buffer,
    declaredType: file.type,
  });

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  let newPublicId = null;

  try {
    await connectDB();
    const { photo, errorResponse } = await loadOwnedPhoto(id, photoId, user.id);
    if (errorResponse) return errorResponse;

    const oldPublicId = photo.cloudinaryPublicId;

    const uploaded = await uploadPrivatePhotoBuffer(buffer, {
      folder: `momently/pages/${photo.pageId.toString()}`,
      publicId: nanoid(16),
    });
    newPublicId = uploaded.cloudinaryPublicId;

    const normalizedFormat = uploaded.format === 'jpg' ? 'jpeg' : uploaded.format;
    const finalBytes = Math.min(uploaded.bytes || buffer.length, LIMITS.MAX_PHOTO_BYTES);

    const updated = await Photo.findByIdAndUpdate(
      photo._id,
      {
        $set: {
          cloudinaryPublicId: uploaded.cloudinaryPublicId,
          width: uploaded.width,
          height: uploaded.height,
          bytes: finalBytes,
          format: ['jpeg', 'png', 'webp'].includes(normalizedFormat)
            ? normalizedFormat
            : validation.format,
        },
      },
      { new: true }
    ).lean();

    // Remove the replaced asset cleanly from Cloudinary & resync storage totals.
    if (oldPublicId && oldPublicId !== newPublicId) {
      try {
        await deletePrivatePhotos([oldPublicId]);
      } catch {
        // Best-effort cleanup
      }
    }
    await syncUserStorageCounters(user.id);

    const pageDoc = await Page.findById(photo.pageId).select('accessVersion').lean();
    const accessVersion = Number(pageDoc?.accessVersion) || 1;

    return NextResponse.json({
      photo: {
        id: updated._id.toString(),
        width: updated.width,
        height: updated.height,
        bytes: updated.bytes,
        format: updated.format,
        caption: updated.caption || '',
        milestoneDate: updated.milestoneDate || '',
        order: updated.order,
        selectedForHeart: Boolean(updated.selectedForHeart),
        photoRole: updated.photoRole || 'standard',
        // Cache-busting query forces immediate refresh of the replaced image in the editor.
        previewUrl: `/api/pages/${photo.pageId.toString()}/photos/${updated._id.toString()}?v=${accessVersion}&u=${Date.now()}`,
      },
    });
  } catch (error) {
    if (newPublicId) {
      try {
        await deletePrivatePhotos([newPublicId]);
      } catch {
        // Best-effort cleanup
      }
    }
    console.error(
      'PUT /api/pages/[id]/photos/[photoId] error:',
      error?.message || 'Unknown error'
    );
    return NextResponse.json({ error: 'Could not replace photo.' }, { status: 500 });
  }
}
