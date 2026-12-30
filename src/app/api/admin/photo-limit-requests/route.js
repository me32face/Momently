import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireApiAdmin } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { PhotoLimitRequest } from '@/models/PhotoLimitRequest';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { User } from '@/models/User';

export async function GET(request) {
  const { errorResponse } = await requireApiAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get('status');
  const query =
    statusFilter && ['pending', 'approved', 'rejected'].includes(statusFilter)
      ? { status: statusFilter }
      : {};

  try {
    await connectDB();
    const docs = await PhotoLimitRequest.find(query)
      .sort({ status: 1, createdAt: -1 })
      .limit(100)
      .lean();

    const pageIds = [...new Set(docs.map((d) => d.pageId?.toString()).filter(Boolean))];
    const ownerIds = [...new Set(docs.map((d) => d.ownerId?.toString()).filter(Boolean))];

    const [pages, owners, counts] = await Promise.all([
      Page.find({ _id: { $in: pageIds } })
        .select('_id slug recipientName occasion photoLimit')
        .lean(),
      User.find({ _id: { $in: ownerIds } }).select('_id email name').lean(),
      Photo.aggregate([
        { $match: { pageId: { $in: pagesIdsToObjectIds(pageIds) } } },
        { $group: { _id: '$pageId', count: { $sum: 1 } } },
      ]),
    ]);

    const pageMap = new Map(pages.map((p) => [p._id.toString(), p]));
    const ownerMap = new Map(owners.map((o) => [o._id.toString(), o]));
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    return NextResponse.json({
      requests: docs.map((doc) => {
        const page = pageMap.get(doc.pageId?.toString());
        const owner = ownerMap.get(doc.ownerId?.toString());
        return {
          id: doc._id.toString(),
          pageId: doc.pageId?.toString() || null,
          currentLimit: doc.currentLimit,
          requestedLimit: doc.requestedLimit,
          reason: doc.reason,
          status: doc.status,
          adminNote: doc.adminNote || '',
          reviewedBy: doc.reviewedBy || null,
          reviewedAt: doc.reviewedAt ? new Date(doc.reviewedAt).toISOString() : null,
          createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
          page: page
            ? {
                id: page._id.toString(),
                slug: page.slug,
                recipientName: page.recipientName,
                occasion: page.occasion,
                photoLimit: page.photoLimit || 10,
                photoCount: countMap.get(page._id.toString()) || 0,
              }
            : null,
          owner: owner
            ? {
                email: owner.email,
                name: owner.name || '',
              }
            : null,
        };
      }),
    });
  } catch (error) {
    console.error('GET /api/admin/photo-limit-requests error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to load requests.' }, { status: 500 });
  }
}

function pagesIdsToObjectIds(ids) {
  return ids.map((id) => new mongoose.Types.ObjectId(id));
}
