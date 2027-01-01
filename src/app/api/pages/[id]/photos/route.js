import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { requireApiUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { deletePrivatePhotos, uploadPrivatePhotoBuffer } from '@/lib/cloudinary';
import { validateImageUpload } from '@/lib/security/uploadCheck';
import { LIMITS } from '@/lib/constants';
import {
  getEffectivePerPagePhotoLimit,
  getEffectiveUserPhotoLimit,
  releasePhotoSlot,
  reservePhotoSlot,
} from '@/lib/storage/syncCounters';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { User } from '@/models/User';

export const runtime = 'nodejs';

async function loadOwnedPage(id, userId) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return {
      page: null,
      errorResponse: NextResponse.json({ error: 'Invalid page ID.' }, { status: 400 }),
    };
  }

  const page = await Page.findById(id).select('_id ownerId photoLimit accessVersion').lean();
  if (!page) {
    return {
      page: null,
      errorResponse: NextResponse.json({ error: 'Page not found.' }, { status: 404 }),
    };
  }

  if (page.ownerId.toString() !== userId) {
    return {
      page: null,
      errorResponse: NextResponse.json({ error: 'Forbidden.' }, { status: 403 }),
    };
  }

  return { page, errorResponse: null };
}

function serializePhoto(photo, pageId, accessVersion = 1) {
  return {
    id: photo._id.toString(),
    width: photo.width,
    height: photo.height,
    bytes: photo.bytes,
    format: photo.format,
    caption: photo.caption || '',
    milestoneDate: photo.milestoneDate || '',
    order: photo.order,
    selectedForHeart: Boolean(photo.selectedForHeart),
    photoRole: photo.photoRole || 'standard',
    // Protected streaming route only — never expose Cloudinary URLs.
    previewUrl: `/api/pages/${pageId}/photos/${photo._id.toString()}?v=${accessVersion}`,
  };
}

export async function GET(_request, { params }) {
  const { user, errorResponse: authError } = await requireApiUser();
  if (authError) return authError;

  const { id } = await params;

  try {
    await connectDB();
    const { page, errorResponse } = await loadOwnedPage(id, user.id);
    if (errorResponse) return errorResponse;

    const photos = await Photo.find({ pageId: page._id })
      .sort({ order: 1, createdAt: 1 })
      .lean();

    return NextResponse.json({
      photos: photos.map((photo) =>
        serializePhoto(photo, page._id.toString(), Number(page.accessVersion) || 1)
      ),
    });
  } catch (error) {
    console.error('GET /api/pages/[id]/photos error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to load photos.' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const { user, errorResponse: authError } = await requireApiUser();
  if (authError) return authError;

  const { id } = await params;

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: 'Expected multipart form data.' }, { status: 400 });
  }

  // Strictly enforce ONE photo per request.
  const entries = formData.getAll('photo');
  if (entries.length !== 1) {
    return NextResponse.json(
      { error: 'Upload exactly one photo per request.' },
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

  const caption = String(formData.get('caption') || '')
    .trim()
    .slice(0, LIMITS.MAX_CAPTION_LENGTH);
  const milestoneDate = String(formData.get('milestoneDate') || '')
    .trim()
    .slice(0, 40);
  const rawRole = String(formData.get('photoRole') || 'standard').trim();
  const photoRole = ['standard', 'first', 'secret', 'puzzle'].includes(rawRole)
    ? rawRole
    : 'standard';
  const rawOrder = Number(formData.get('order'));

  let uploadedPublicId = null;
  let slotReserved = false;
  let reservedPageId = null;

  try {
    await connectDB();
    const { page, errorResponse } = await loadOwnedPage(id, user.id);
    if (errorResponse) return errorResponse;
    reservedPageId = page._id;

    const dbUser = await User.findById(user.id)
      .select('totalPhotoLimit photoCount')
      .lean();

    const approvedPageLimit = getEffectivePerPagePhotoLimit(page);
    const approvedUserLimit = getEffectiveUserPhotoLimit(dbUser);

    // Atomic slot reservation across BOTH page & account limits.
    const reservation = await reservePhotoSlot({
      pageId: page._id,
      userId: user.id,
      pagePhotoLimit: approvedPageLimit,
      userPhotoLimit: approvedUserLimit,
    });

    if (!reservation.ok) {
      return NextResponse.json({ error: reservation.error }, { status: 403 });
    }
    slotReserved = true;

    const order =
      Number.isInteger(rawOrder) && rawOrder >= 0
        ? rawOrder
        : await Photo.countDocuments({ pageId: page._id });

    const uploaded = await uploadPrivatePhotoBuffer(buffer, {
      folder: `momently/pages/${page._id.toString()}`,
      publicId: nanoid(16),
    });
    uploadedPublicId = uploaded.cloudinaryPublicId;

    const normalizedFormat = uploaded.format === 'jpg' ? 'jpeg' : uploaded.format;
    const finalBytes = Math.min(uploaded.bytes || buffer.length, LIMITS.MAX_PHOTO_BYTES);

    if (photoRole !== 'standard') {
      await Photo.updateMany(
        { pageId: page._id, photoRole },
        { $set: { photoRole: 'standard' } }
      );
    }

    const created = await Photo.create({
      pageId: page._id,
      chapterId: null,
      cloudinaryPublicId: uploaded.cloudinaryPublicId,
      resourceType: 'image',
      width: uploaded.width,
      height: uploaded.height,
      bytes: finalBytes,
      format: ['jpeg', 'png', 'webp'].includes(normalizedFormat)
        ? normalizedFormat
        : validation.format,
      caption,
      milestoneDate,
      photoRole,
      order,
    });

    await User.updateOne({ _id: user.id }, { $inc: { totalBytes: finalBytes } });

    return NextResponse.json(
      { photo: serializePhoto(created, page._id.toString(), Number(page.accessVersion) || 1) },
      { status: 201 }
    );
  } catch (error) {
    if (slotReserved && reservedPageId) {
      try {
        await releasePhotoSlot({ pageId: reservedPageId, userId: user.id });
      } catch {
        // Best-effort rollback
      }
    }
    // Clean up orphaned Cloudinary asset if DB write failed after upload
    if (uploadedPublicId) {
      try {
        await deletePrivatePhotos([uploadedPublicId]);
      } catch {
        // Best-effort cleanup
      }
    }
    console.error('POST /api/pages/[id]/photos error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to upload photo.' }, { status: 500 });
  }
}

const reorderPhotosSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1).max(LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE),
});

/**
 * Owner-only photo reordering endpoint.
 * Persists new `order` indices atomically for photos belonging to this page.
 */
export async function PATCH(request, { params }) {
  const { user, errorResponse: authError } = await requireApiUser();
  if (authError) return authError;

  const { id } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = reorderPhotosSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid photo order list.' }, { status: 400 });
  }

  const uniqueIds = Array.from(new Set(parsed.data.orderedIds));
  if (!uniqueIds.every((pid) => mongoose.Types.ObjectId.isValid(pid))) {
    return NextResponse.json({ error: 'Invalid photo ID in list.' }, { status: 400 });
  }

  try {
    await connectDB();
    const { page, errorResponse } = await loadOwnedPage(id, user.id);
    if (errorResponse) return errorResponse;

    const ops = uniqueIds.map((pid, idx) => ({
      updateOne: {
        filter: { _id: new mongoose.Types.ObjectId(pid), pageId: page._id },
        update: { $set: { order: idx } },
      },
    }));

    if (ops.length > 0) {
      await Photo.bulkWrite(ops);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('PATCH /api/pages/[id]/photos error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not save photo order.' }, { status: 500 });
  }
}
