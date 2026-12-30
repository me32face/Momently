import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireApiUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { LIMITS } from '@/lib/constants';
import { Page } from '@/models/Page';
import { PhotoLimitRequest } from '@/models/PhotoLimitRequest';

const createRequestSchema = z.object({
  requestedLimit: z
    .number()
    .int()
    .min(LIMITS.MAX_PHOTOS_PER_PAGE + 1)
    .max(LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE),
  reason: z
    .string()
    .trim()
    .min(5, 'Please share a short reason for needing more photos.')
    .max(500, 'Please keep your reason under 500 characters.'),
});

function serializeRequest(doc) {
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    pageId: doc.pageId.toString(),
    currentLimit: doc.currentLimit,
    requestedLimit: doc.requestedLimit,
    reason: doc.reason,
    status: doc.status,
    adminNote: doc.adminNote || '',
    reviewedAt: doc.reviewedAt ? new Date(doc.reviewedAt).toISOString() : null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
  };
}

export async function GET(_request, { params }) {
  const { user, errorResponse } = await requireApiUser();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid page ID.' }, { status: 400 });
  }

  try {
    await connectDB();
    const page = await Page.findById(id).select('_id ownerId photoLimit').lean();
    if (!page) return NextResponse.json({ error: 'Page not found.' }, { status: 404 });
    if (page.ownerId.toString() !== user.id) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const latest = await PhotoLimitRequest.findOne({ pageId: page._id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      photoLimit: Math.min(
        LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
        Math.max(LIMITS.MAX_PHOTOS_PER_PAGE, Number(page.photoLimit) || LIMITS.MAX_PHOTOS_PER_PAGE)
      ),
      latestRequest: serializeRequest(latest),
    });
  } catch (error) {
    console.error('GET photo-limit-request error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not load request status.' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const { user, errorResponse } = await requireApiUser();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid page ID.' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = createRequestSchema.safeParse({
    requestedLimit: Number(body?.requestedLimit),
    reason: body?.reason,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues?.[0]?.message || 'Please check your request details.' },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const page = await Page.findById(id).select('_id ownerId photoLimit').lean();
    if (!page) return NextResponse.json({ error: 'Page not found.' }, { status: 404 });
    if (page.ownerId.toString() !== user.id) {
      return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
    }

    const currentLimit = Math.min(
      LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
      Math.max(LIMITS.MAX_PHOTOS_PER_PAGE, Number(page.photoLimit) || LIMITS.MAX_PHOTOS_PER_PAGE)
    );

    if (currentLimit >= LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE) {
      return NextResponse.json(
        { error: `This page is already at the maximum limit of ${LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE} photos.` },
        { status: 400 }
      );
    }

    if (parsed.data.requestedLimit <= currentLimit) {
      return NextResponse.json(
        { error: `Choose a number higher than your current limit of ${currentLimit}.` },
        { status: 400 }
      );
    }

    const existingPending = await PhotoLimitRequest.findOne({
      pageId: page._id,
      status: 'pending',
    }).lean();

    if (existingPending) {
      return NextResponse.json(
        { error: 'You already have a pending photo limit request for this page.' },
        { status: 409 }
      );
    }

    const created = await PhotoLimitRequest.create({
      pageId: page._id,
      ownerId: user.id,
      currentLimit,
      requestedLimit: parsed.data.requestedLimit,
      reason: parsed.data.reason,
      status: 'pending',
    });

    return NextResponse.json({ request: serializeRequest(created) }, { status: 201 });
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json(
        { error: 'You already have a pending photo limit request for this page.' },
        { status: 409 }
      );
    }
    console.error('POST photo-limit-request error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not submit request.' }, { status: 500 });
  }
}
