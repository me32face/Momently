import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireApiAdmin } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { LIMITS } from '@/lib/constants';
import { User } from '@/models/User';

const updateLimitsSchema = z.object({
  pageLimit: z
    .number()
    .int()
    .min(1)
    .max(LIMITS.ABSOLUTE_MAX_PAGES_PER_USER)
    .optional(),
  totalPhotoLimit: z
    .number()
    .int()
    .min(1)
    .max(LIMITS.ABSOLUTE_MAX_PHOTOS_PER_USER)
    .optional(),
});

export async function PATCH(request, { params }) {
  const { errorResponse } = await requireApiAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid user ID.' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = updateLimitsSchema.safeParse({
    pageLimit: body?.pageLimit !== undefined ? Number(body.pageLimit) : undefined,
    totalPhotoLimit:
      body?.totalPhotoLimit !== undefined ? Number(body.totalPhotoLimit) : undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please enter valid whole-number limits.' },
      { status: 400 }
    );
  }

  const updates = {};
  if (parsed.data.pageLimit !== undefined) updates.pageLimit = parsed.data.pageLimit;
  if (parsed.data.totalPhotoLimit !== undefined) {
    updates.totalPhotoLimit = parsed.data.totalPhotoLimit;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No limit changes provided.' }, { status: 400 });
  }

  try {
    await connectDB();
    const updated = await User.findByIdAndUpdate(id, { $set: updates }, { new: true })
      .select('_id email name pageLimit totalPhotoLimit')
      .lean();

    if (!updated) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: updated._id.toString(),
        email: updated.email,
        pageLimit: updated.pageLimit,
        totalPhotoLimit: updated.totalPhotoLimit,
      },
    });
  } catch (error) {
    console.error('PATCH /api/admin/users/[id] error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not update user limits.' }, { status: 500 });
  }
}
