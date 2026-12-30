import mongoose from 'mongoose';
import { LIMITS } from '@/lib/constants';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { User } from '@/models/User';

export function getEffectivePageLimit(userDoc) {
  return Math.min(
    LIMITS.ABSOLUTE_MAX_PAGES_PER_USER,
    Math.max(1, Number(userDoc?.pageLimit) || LIMITS.DEFAULT_MAX_PAGES_PER_USER)
  );
}

export function getEffectiveUserPhotoLimit(userDoc) {
  return Math.min(
    LIMITS.ABSOLUTE_MAX_PHOTOS_PER_USER,
    Math.max(1, Number(userDoc?.totalPhotoLimit) || LIMITS.DEFAULT_MAX_PHOTOS_PER_USER)
  );
}

export function getEffectivePerPagePhotoLimit(pageDoc) {
  return Math.min(
    LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
    Math.max(
      LIMITS.MAX_PHOTOS_PER_PAGE,
      Number(pageDoc?.photoLimit) || LIMITS.MAX_PHOTOS_PER_PAGE
    )
  );
}

/**
 * Recomputes exact pageCount, photoCount, and totalBytes for a user from real DB rows.
 * Guarantees zero counter drift after deletions or migrations.
 */
export async function syncUserStorageCounters(userId) {
  const ownerObjectId = new mongoose.Types.ObjectId(String(userId));
  const pages = await Page.find({ ownerId: ownerObjectId }).select('_id').lean();
  const pageIds = pages.map((p) => p._id);

  let photoCount = 0;
  let totalBytes = 0;

  if (pageIds.length > 0) {
    const agg = await Photo.aggregate([
      { $match: { pageId: { $in: pageIds } } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          bytes: { $sum: '$bytes' },
        },
      },
    ]);
    if (agg[0]) {
      photoCount = agg[0].count || 0;
      totalBytes = agg[0].bytes || 0;
    }
  }

  await User.updateOne(
    { _id: ownerObjectId },
    {
      $set: {
        pageCount: pages.length,
        photoCount,
        totalBytes,
      },
    }
  );

  return { pageCount: pages.length, photoCount, totalBytes };
}

/**
 * Recomputes exact photoCount for a single page from real DB rows.
 */
export async function syncPagePhotoCount(pageId) {
  const pageObjectId = new mongoose.Types.ObjectId(String(pageId));
  const count = await Photo.countDocuments({ pageId: pageObjectId });
  await Page.updateOne({ _id: pageObjectId }, { $set: { photoCount: count } });
  return count;
}

/**
 * Atomically reserves 1 photo slot across BOTH the page limit and account limit.
 * Never exceeds either limit under parallel uploads.
 */
export async function reservePhotoSlot({ pageId, userId, pagePhotoLimit, userPhotoLimit }) {
  const pageObjectId = new mongoose.Types.ObjectId(String(pageId));
  const userObjectId = new mongoose.Types.ObjectId(String(userId));

  // Ensure legacy docs missing `photoCount` are handled safely ($or with $exists: false)
  const reservedPage = await Page.findOneAndUpdate(
    {
      _id: pageObjectId,
      ownerId: userObjectId,
      $or: [{ photoCount: { $lt: pagePhotoLimit } }, { photoCount: { $exists: false } }],
    },
    { $inc: { photoCount: 1 } },
    { new: true }
  ).lean();

  if (!reservedPage) {
    return {
      ok: false,
      reason: 'page_limit',
      error: `This page has reached its limit of ${pagePhotoLimit} photos. You can request more photos on the Edit page.`,
    };
  }

  // Double-check if a legacy doc without photoCount jumped past limit
  if (reservedPage.photoCount > pagePhotoLimit) {
    await Page.updateOne({ _id: pageObjectId }, { $inc: { photoCount: -1 } });
    return {
      ok: false,
      reason: 'page_limit',
      error: `This page has reached its limit of ${pagePhotoLimit} photos. You can request more photos on the Edit page.`,
    };
  }

  const reservedUser = await User.findOneAndUpdate(
    {
      _id: userObjectId,
      $or: [{ photoCount: { $lt: userPhotoLimit } }, { photoCount: { $exists: false } }],
    },
    { $inc: { photoCount: 1 } },
    { new: true }
  ).lean();

  if (!reservedUser) {
    await Page.updateOne({ _id: pageObjectId }, { $inc: { photoCount: -1 } });
    return {
      ok: false,
      reason: 'account_photo_limit',
      error: `You’ve reached your account limit of ${userPhotoLimit} photos across all your pages. Remove a photo to add a new one, or contact support for more space.`,
    };
  }

  if (reservedUser.photoCount > userPhotoLimit) {
    await Promise.all([
      Page.updateOne({ _id: pageObjectId }, { $inc: { photoCount: -1 } }),
      User.updateOne({ _id: userObjectId }, { $inc: { photoCount: -1 } }),
    ]);
    return {
      ok: false,
      reason: 'account_photo_limit',
      error: `You’ve reached your account limit of ${userPhotoLimit} photos across all your pages. Remove a photo to add a new one, or contact support for more space.`,
    };
  }

  return { ok: true };
}

/**
 * Releases a previously reserved photo slot when an upload fails or rolls back.
 */
export async function releasePhotoSlot({ pageId, userId }) {
  await Promise.all([
    Page.updateOne(
      { _id: pageId, photoCount: { $gt: 0 } },
      { $inc: { photoCount: -1 } }
    ),
    User.updateOne(
      { _id: userId, photoCount: { $gt: 0 } },
      { $inc: { photoCount: -1 } }
    ),
  ]);
}

/**
 * Atomically reserves 1 page slot against the user's account pageLimit.
 */
export async function reservePageSlot({ userId, pageLimit }) {
  const userObjectId = new mongoose.Types.ObjectId(String(userId));

  const reserved = await User.findOneAndUpdate(
    {
      _id: userObjectId,
      $or: [{ pageCount: { $lt: pageLimit } }, { pageCount: { $exists: false } }],
    },
    { $inc: { pageCount: 1 } },
    { new: true }
  ).lean();

  if (!reserved) {
    return {
      ok: false,
      error: `You’ve reached your limit of ${pageLimit} pages. Delete a page you no longer need to make room for a new one.`,
    };
  }

  if (reserved.pageCount > pageLimit) {
    await User.updateOne({ _id: userObjectId }, { $inc: { pageCount: -1 } });
    return {
      ok: false,
      error: `You’ve reached your limit of ${pageLimit} pages. Delete a page you no longer need to make room for a new one.`,
    };
  }

  return { ok: true };
}

export async function releasePageSlot({ userId }) {
  await User.updateOne(
    { _id: userId, pageCount: { $gt: 0 } },
    { $inc: { pageCount: -1 } }
  );
}

export function formatStorageSize(bytes) {
  const safe = Number(bytes) || 0;
  if (safe < 1024) return `${safe} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  if (safe < 1024 * 1024 * 1024) return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
  return `${(safe / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
