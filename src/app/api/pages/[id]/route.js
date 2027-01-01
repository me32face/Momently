import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireApiUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { deletePrivatePhotos } from '@/lib/cloudinary';
import { hashPasscode } from '@/lib/security/passcode';
import { normalizeHerNightConfig, serializeOwnerPage, updatePageSchema } from '@/lib/validation/page';
import { syncUserStorageCounters } from '@/lib/storage/syncCounters';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { Chapter } from '@/models/Chapter';
import { Wish } from '@/models/Wish';
import { PasscodeAttempt } from '@/models/PasscodeAttempt';
import { Report } from '@/models/Report';
import { PhotoLimitRequest } from '@/models/PhotoLimitRequest';
import { Theme } from '@/models/Theme';

async function loadOwnedPage(id, userId) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return {
      page: null,
      errorResponse: NextResponse.json({ error: 'Invalid page ID.' }, { status: 400 }),
    };
  }

  const page = await Page.findById(id).lean();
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

    const accessVersion = Number(page.accessVersion) || 1;
    return NextResponse.json({
      page: serializeOwnerPage(page, photos.length),
      photos: photos.map((photo) => ({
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
        // Never expose Cloudinary URLs or public IDs; stream via protected route.
        previewUrl: `/api/pages/${page._id.toString()}/photos/${photo._id.toString()}?v=${accessVersion}`,
      })),
    });
  } catch (error) {
    console.error('GET /api/pages/[id] error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to load page.' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const { user, errorResponse: authError } = await requireApiUser();
  if (authError) return authError;

  const { id } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = updatePageSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues?.[0];
    return NextResponse.json(
      { error: firstIssue?.message || 'Invalid page updates.' },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const { page, errorResponse } = await loadOwnedPage(id, user.id);
    if (errorResponse) return errorResponse;

    const data = parsed.data;
    const updates = {};

    for (const key of [
      'occasion',
      'recipientType',
      'recipientRelation',
      'language',
      'recipientName',
      'senderName',
      'headline',
      'message',
      'finalRevealText',
      'showCountdown',
    ]) {
      if (data[key] !== undefined) {
        updates[key] = data[key];
      }
    }

    if (data.togetherSince !== undefined) {
      updates.togetherSince = data.togetherSince ? new Date(data.togetherSince) : null;
    }

    if (data.reasons !== undefined) {
      updates.reasons = data.reasons.map((r) => r.trim()).filter(Boolean);
    }

    if (data.herNight !== undefined) {
      updates.herNight = normalizeHerNightConfig(data.herNight);
    }

    const nextTemplateId = data.templateId || page.templateId;
    const nextThemeSlug = data.themeSlug || page.themeSlug;

    if (data.templateId || data.themeSlug) {
      const theme = await Theme.findOne({
        slug: nextThemeSlug,
        templateId: nextTemplateId,
        status: 'approved',
      }).lean();

      if (!theme) {
        return NextResponse.json(
          { error: 'Please choose an approved theme for this template.' },
          { status: 400 }
        );
      }

      updates.templateId = nextTemplateId;
      updates.themeSlug = theme.slug;
      updates.themeId = theme._id;
    }

    if (data.revealAt !== undefined) {
      updates.revealAt = data.revealAt ? new Date(data.revealAt) : null;
    }
    if (data.showCountdown === false) {
      updates.revealAt = null;
    }

    const updateOps = { $set: updates };
    if (data.passcode) {
      updates.passcodeHash = hashPasscode(data.passcode);
      updates.passcodeRequired = true;
      // Immediately revoke all existing unlock cookies and bust cached photo URLs.
      updateOps.$inc = { accessVersion: 1 };
    }

    const updated = await Page.findByIdAndUpdate(page._id, updateOps, { new: true }).lean();
    const photoCount = await Photo.countDocuments({ pageId: page._id });

    return NextResponse.json({
      page: serializeOwnerPage(updated, photoCount),
    });
  } catch (error) {
    console.error('PATCH /api/pages/[id] error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not update page.' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const { user, errorResponse: authError } = await requireApiUser();
  if (authError) return authError;

  const { id } = await params;

  try {
    await connectDB();
    const { page, errorResponse } = await loadOwnedPage(id, user.id);
    if (errorResponse) return errorResponse;

    const photos = await Photo.find({ pageId: page._id }).select('cloudinaryPublicId').lean();
    const publicIds = photos.map((p) => p.cloudinaryPublicId).filter(Boolean);

    if (publicIds.length > 0) {
      await deletePrivatePhotos(publicIds);
    }

    await Promise.all([
      Photo.deleteMany({ pageId: page._id }),
      Chapter.deleteMany({ pageId: page._id }),
      Wish.deleteMany({ pageId: page._id }),
      PasscodeAttempt.deleteMany({ pageId: page._id }),
      Report.deleteMany({ pageId: page._id }),
      PhotoLimitRequest.deleteMany({ pageId: page._id }),
      Page.deleteOne({ _id: page._id }),
    ]);

    await syncUserStorageCounters(user.id);

    return NextResponse.json({ ok: true, deletedPhotos: publicIds.length });
  } catch (error) {
    console.error('DELETE /api/pages/[id] error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not delete page.' }, { status: 500 });
  }
}
