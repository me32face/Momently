import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireApiAdmin } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { LIMITS } from '@/lib/constants';
import { Page } from '@/models/Page';
import { PhotoLimitRequest } from '@/models/PhotoLimitRequest';

const reviewSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  adminNote: z.string().trim().max(300).optional(),
  approvedLimit: z
    .number()
    .int()
    .min(LIMITS.MAX_PHOTOS_PER_PAGE)
    .max(LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE)
    .optional(),
});

export async function PATCH(request, { params }) {
  const { user, errorResponse } = await requireApiAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid request ID.' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = reviewSchema.safeParse({
    status: body?.status,
    adminNote: body?.adminNote,
    approvedLimit: body?.approvedLimit !== undefined ? Number(body.approvedLimit) : undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid review decision.' }, { status: 400 });
  }

  try {
    await connectDB();
    const existing = await PhotoLimitRequest.findById(id).lean();
    if (!existing) {
      return NextResponse.json({ error: 'Request not found.' }, { status: 404 });
    }

    const finalLimit =
      parsed.data.status === 'approved'
        ? Math.min(
            LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
            Math.max(
              existing.currentLimit,
              parsed.data.approvedLimit || existing.requestedLimit
            )
          )
        : existing.currentLimit;

    const updated = await PhotoLimitRequest.findByIdAndUpdate(
      id,
      {
        $set: {
          status: parsed.data.status,
          adminNote: parsed.data.adminNote || '',
          reviewedBy: user.email,
          reviewedAt: new Date(),
        },
      },
      { new: true }
    ).lean();

    if (parsed.data.status === 'approved') {
      await Page.findByIdAndUpdate(existing.pageId, {
        $set: { photoLimit: finalLimit },
      });
    }

    return NextResponse.json({
      request: {
        id: updated._id.toString(),
        status: updated.status,
        adminNote: updated.adminNote || '',
        reviewedBy: updated.reviewedBy,
        reviewedAt: updated.reviewedAt ? new Date(updated.reviewedAt).toISOString() : null,
      },
      photoLimit: finalLimit,
    });
  } catch (error) {
    console.error(
      'PATCH /api/admin/photo-limit-requests/[id] error:',
      error?.message || 'Unknown error'
    );
    return NextResponse.json({ error: 'Could not update request.' }, { status: 500 });
  }
}
