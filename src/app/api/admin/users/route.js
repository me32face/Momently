import { NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { LIMITS } from '@/lib/constants';
import { User } from '@/models/User';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';

export async function GET() {
  const { errorResponse } = await requireApiAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();

    const [users, pages, photoAgg] = await Promise.all([
      User.find({})
        .select('_id email name pageLimit totalPhotoLimit pageCount photoCount totalBytes createdAt')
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

    let totalPages = 0;
    let totalPhotos = 0;
    let totalStorageBytes = 0;

    const serializedUsers = users.map((u) => {
      const live = statsByOwner.get(u._id.toString()) || { pages: 0, photos: 0, bytes: 0 };
      totalPages += live.pages;
      totalPhotos += live.photos;
      totalStorageBytes += live.bytes;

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

    return NextResponse.json({
      totals: {
        totalUsers: serializedUsers.length,
        totalPages,
        totalPhotos,
        totalStorageBytes,
      },
      users: serializedUsers,
    });
  } catch (error) {
    console.error('GET /api/admin/users error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to load users.' }, { status: 500 });
  }
}
