import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { fetchPrivatePhotoResponse } from '@/lib/cloudinary';
import { isBeforeRevealTime } from '@/lib/security/rateLimit';
import { getUnlockCookieName, verifyUnlockToken } from '@/lib/security/unlockToken';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';

export const runtime = 'nodejs';

const MIME_BY_FORMAT = {
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

/**
 * Streams a private surprise-page photo ONLY after:
 * 1. The page is active (not disabled).
 * 2. The reveal time has passed (if countdown is enabled).
 * 3. The visitor holds a valid unlock cookie matching the page's current accessVersion.
 *
 * Never redirects to or exposes a Cloudinary URL.
 */
export async function GET(_request, { params }) {
  const { slug, photoId } = await params;

  if (!slug || !mongoose.Types.ObjectId.isValid(photoId)) {
    return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  }

  try {
    await connectDB();
    const page = await Page.findOne({ slug, status: 'published' })
      .select('_id slug isDisabled showCountdown revealAt accessVersion')
      .lean();

    if (!page || page.isDisabled) {
      return NextResponse.json(
        { error: 'This page is not available.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (isBeforeRevealTime(page)) {
      return NextResponse.json(
        { error: 'This surprise is not ready to open yet.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get(getUnlockCookieName(page.slug))?.value;
    const isUnlocked = verifyUnlockToken(token, {
      slug: page.slug,
      pageId: page._id.toString(),
      accessVersion: Number(page.accessVersion) || 1,
    });

    if (!isUnlocked) {
      return NextResponse.json(
        { error: 'Please unlock this page to view its photos.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const photo = await Photo.findOne({ _id: photoId, pageId: page._id }).lean();
    if (!photo) {
      return NextResponse.json({ error: 'Photo not found.' }, { status: 404 });
    }

    const upstream = await fetchPrivatePhotoResponse(photo.cloudinaryPublicId, {
      format: photo.format,
    });

    const contentType = MIME_BY_FORMAT[photo.format] || 'application/octet-stream';
    const contentLength = upstream.headers.get('content-length');
    const headers = {
      'Content-Type': contentType,
      // Private browser cache for up to 5 minutes only — never public/CDN caching.
      // Photo URLs carry ?v=<accessVersion>, so passcode changes or disables force fresh URLs.
      'Cache-Control': 'private, max-age=300, must-revalidate',
      Vary: 'Cookie',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    };
    if (contentLength) {
      headers['Content-Length'] = contentLength;
    }

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error(
      'GET /api/surprise/[slug]/photos/[photoId] error:',
      error?.message || 'Unknown error'
    );
    return NextResponse.json({ error: 'Could not load photo.' }, { status: 502 });
  }
}
