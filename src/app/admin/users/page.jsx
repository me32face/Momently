import { requireAdminPage } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { LIMITS } from '@/lib/constants';
import { User } from '@/models/User';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { AdminNav } from '@/components/admin/AdminNav';
import { AdminAccessDenied } from '@/components/admin/AdminAccessDenied';
import { AdminUsersManager } from '@/components/admin/AdminUsersManager';

export const metadata = {
  title: 'Admin Users & Storage — Momently',
  robots: { index: false, follow: false },
};

export default async function AdminUsersPage() {
  const { allowed, user } = await requireAdminPage('/admin/users');
  if (!allowed) {
    return <AdminAccessDenied email={user.email} />;
  }

  await connectDB();
  const [users, pages, photoAgg] = await Promise.all([
    User.find({})
      .select('_id email name pageLimit totalPhotoLimit createdAt')
      .sort({ createdAt: -1 })
      .lean(),
    Page.find({}).select('_id ownerId').lean(),
    Photo.aggregate([
      {
        $group: {
          _id: '$pageId',
          count: { $sum: 1 },
          bytes: { $sum: '$bytes' },
        },
      },
    ]),
  ]);

  const photoByPage = new Map(
    photoAgg.map((row) => [row._id.toString(), { count: row.count || 0, bytes: row.bytes || 0 }])
  );

  const statsByOwner = new Map();
  for (const page of pages) {
    const ownerId = page.ownerId.toString();
    const prev = statsByOwner.get(ownerId) || { pages: 0, photos: 0, bytes: 0 };
    const pStats = photoByPage.get(page._id.toString()) || { count: 0, bytes: 0 };
    statsByOwner.set(ownerId, {
      pages: prev.pages + 1,
      photos: prev.photos + pStats.count,
      bytes: prev.bytes + pStats.bytes,
    });
  }

  const initialUsers = users.map((u) => {
    const live = statsByOwner.get(u._id.toString()) || { pages: 0, photos: 0, bytes: 0 };

    return {
      id: u._id.toString(),
      email: u.email,
      name: u.name || '',
      pageCount: live.pages,
      pageLimit: Number(u.pageLimit) || LIMITS.DEFAULT_MAX_PAGES_PER_USER,
      photoCount: live.photos,
      totalPhotoLimit: Number(u.totalPhotoLimit) || LIMITS.DEFAULT_MAX_PHOTOS_PER_USER,
      totalBytes: live.bytes,
      createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : null,
    };
  });

  const initialTotals = initialUsers.reduce(
    (acc, u) => ({
      totalUsers: acc.totalUsers + 1,
      totalPages: acc.totalPages + u.pageCount,
      totalPhotos: acc.totalPhotos + u.photoCount,
      totalStorageBytes: acc.totalStorageBytes + u.totalBytes,
    }),
    { totalUsers: 0, totalPages: 0, totalPhotos: 0, totalStorageBytes: 0 }
  );

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <AdminNav activeTab="users" userEmail={user.email} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Users &amp; storage
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Track total storage and adjust page or photo limits per account (default 3 pages, 60
            photos).
          </p>
        </div>

        <AdminUsersManager initialTotals={initialTotals} initialUsers={initialUsers} />
      </main>
    </div>
  );
}
