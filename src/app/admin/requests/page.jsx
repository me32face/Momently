import mongoose from 'mongoose';
import { requireAdminPage } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { PhotoLimitRequest } from '@/models/PhotoLimitRequest';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { User } from '@/models/User';
import { AdminNav } from '@/components/admin/AdminNav';
import { AdminAccessDenied } from '@/components/admin/AdminAccessDenied';
import { AdminPhotoRequestsManager } from '@/components/admin/AdminPhotoRequestsManager';

export const metadata = {
  title: 'Admin Photo Requests — Momently',
  robots: { index: false, follow: false },
};

export default async function AdminRequestsPage() {
  const { allowed, user } = await requireAdminPage('/admin/requests');
  if (!allowed) {
    return <AdminAccessDenied email={user.email} />;
  }

  await connectDB();
  const docs = await PhotoLimitRequest.find({})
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
    pageIds.length > 0
      ? Photo.aggregate([
          { $match: { pageId: { $in: pageIds.map((id) => new mongoose.Types.ObjectId(id)) } } },
          { $group: { _id: '$pageId', count: { $sum: 1 } } },
        ])
      : [],
  ]);

  const pageMap = new Map(pages.map((p) => [p._id.toString(), p]));
  const ownerMap = new Map(owners.map((o) => [o._id.toString(), o]));
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

  const initialRequests = docs.map((doc) => {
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
  });

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <AdminNav activeTab="requests" userEmail={user.email} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Photo limit requests
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Review owner requests to add more than 10 photos on a single page (up to 30 maximum).
          </p>
        </div>

        <AdminPhotoRequestsManager initialRequests={initialRequests} />
      </main>
    </div>
  );
}
