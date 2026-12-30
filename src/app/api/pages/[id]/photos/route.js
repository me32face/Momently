import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { nanoid } from 'nanoid';
import { requireApiUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { deletePrivatePhotos, uploadPrivatePhotoBuffer } from '@/lib/cloudinary';
import { validateImageUpload } from '@/lib/security/uploadCheck';
import { LIMITS } from '@/lib/constants';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';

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
  const rawOrder = Number(formData.get('order'));

  let uploadedPublicId = null;

  try {
    await connectDB();
    const { page, errorResponse } = await loadOwnedPage(id, user.id);
    if (errorResponse) return errorResponse;

    const approvedLimit = Math.min(
      LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
      Math.max(LIMITS.MAX_PHOTOS_PER_PAGE, Number(page.photoLimit) || LIMITS.MAX_PHOTOS_PER_PAGE)
    );
    const existingCount = await Photo.countDocuments({ pageId: page._id });
    if (existingCount >= approvedLimit) {
      return NextResponse.json(
        { error: `This page allows up to ${approvedLimit} photos right now.` },
        { status: 400 }
      );
    }

    const order = Number.isInteger(rawOrder) && rawOrder >= 0 ? rawOrder : existingCount;

    const uploaded = await uploadPrivatePhotoBuffer(buffer, {
      folder: `momently/pages/${page._id.toString()}`,
      publicId: nanoid(16),
    });
    uploadedPublicId = uploaded.cloudinaryPublicId;

    const normalizedFormat = uploaded.format === 'jpg' ? 'jpeg' : uploaded.format;
    const finalBytes = Math.min(uploaded.bytes || buffer.length, LIMITS.MAX_PHOTO_BYTES);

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
      order,
    });

    return NextResponse.json(
      { photo: serializePhoto(created, page._id.toString(), Number(page.accessVersion) || 1) },
      { status: 201 }
    );
  } catch (error) {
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
