import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireApiUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { deletePrivatePhotos } from '@/lib/cloudinary';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { Chapter } from '@/models/Chapter';
import { Wish } from '@/models/Wish';
import { PasscodeAttempt } from '@/models/PasscodeAttempt';
import { Report } from '@/models/Report';
import { PhotoLimitRequest } from '@/models/PhotoLimitRequest';
import { User } from '@/models/User';

export const runtime = 'nodejs';

const confirmSchema = z.object({
  confirm: z.literal('DELETE'),
});

/**
 * Permanently deletes the signed-in user's account, all their surprise pages,
 * and every private photo stored in Cloudinary.
 */
export async function DELETE(request) {
  const { user, errorResponse } = await requireApiUser();
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Please confirm account deletion.' }, { status: 400 });
  }

  const parsed = confirmSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Type DELETE to confirm account deletion.' }, { status: 400 });
  }

  try {
    await connectDB();

    const pages = await Page.find({ ownerId: user.id }).select('_id').lean();
    const pageIds = pages.map((p) => p._id);

    if (pageIds.length > 0) {
      const photos = await Photo.find({ pageId: { $in: pageIds } })
        .select('cloudinaryPublicId')
        .lean();
      const publicIds = photos.map((p) => p.cloudinaryPublicId).filter(Boolean);

      if (publicIds.length > 0) {
        await deletePrivatePhotos(publicIds);
      }

      await Promise.all([
        Photo.deleteMany({ pageId: { $in: pageIds } }),
        Chapter.deleteMany({ pageId: { $in: pageIds } }),
        Wish.deleteMany({ pageId: { $in: pageIds } }),
        PasscodeAttempt.deleteMany({ pageId: { $in: pageIds } }),
        Report.deleteMany({ pageId: { $in: pageIds } }),
        PhotoLimitRequest.deleteMany({ pageId: { $in: pageIds } }),
        Page.deleteMany({ ownerId: user.id }),
      ]);
    }

    await User.deleteOne({ _id: user.id });

    return NextResponse.json({ ok: true, deletedPages: pageIds.length });
  } catch (error) {
    console.error('DELETE /api/account error:', error?.message || 'Unknown error');
    return NextResponse.json(
      { error: 'Could not delete your account right now. Please try again.' },
      { status: 500 }
    );
  }
}
