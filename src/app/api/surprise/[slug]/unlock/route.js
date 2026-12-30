import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { verifyPasscode } from '@/lib/security/passcode';
import {
  checkPasscodeRateLimit,
  clearIpPasscodeAttempts,
  getClientIpFromRequest,
  hashClientIp,
  isBeforeRevealTime,
  recordFailedPasscodeAttempt,
} from '@/lib/security/rateLimit';
import {
  createUnlockToken,
  getUnlockCookieName,
  getUnlockCookieOptions,
} from '@/lib/security/unlockToken';
import { Page } from '@/models/Page';

export const runtime = 'nodejs';

const unlockSchema = z.object({
  passcode: z.string().min(1, 'Please enter the passcode.').max(64),
});

export async function POST(request, { params }) {
  const { slug } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = unlockSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please enter the passcode.' }, { status: 400 });
  }

  try {
    await connectDB();
    const page = await Page.findOne({ slug, status: 'published' })
      .select('+passcodeHash _id slug isDisabled showCountdown revealAt accessVersion')
      .lean();

    if (!page || page.isDisabled) {
      return NextResponse.json({ error: 'This page is not available.' }, { status: 404 });
    }

    if (isBeforeRevealTime(page)) {
      return NextResponse.json(
        { error: 'This surprise is not ready to open yet.' },
        { status: 403 }
      );
    }

    const ipHash = hashClientIp(getClientIpFromRequest(request));
    const limit = await checkPasscodeRateLimit(page._id.toString(), ipHash);

    if (!limit.allowed) {
      const waitMinutes = Math.max(1, Math.ceil(limit.retryAfterSec / 60));
      return NextResponse.json(
        {
          error: `Too many wrong tries. Please wait about ${waitMinutes} minute${
            waitMinutes === 1 ? '' : 's'
          } and try again.`,
          retryAfterSec: limit.retryAfterSec,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSec) },
        }
      );
    }

    const valid = verifyPasscode(parsed.data.passcode, page.passcodeHash);
    if (!valid) {
      const attemptState = await recordFailedPasscodeAttempt(page._id.toString(), ipHash);
      if (attemptState.locked) {
        const waitMinutes = Math.max(1, Math.ceil(attemptState.retryAfterSec / 60));
        return NextResponse.json(
          {
            error: `Too many wrong tries. Please wait about ${waitMinutes} minute${
              waitMinutes === 1 ? '' : 's'
            } and try again.`,
            retryAfterSec: attemptState.retryAfterSec,
          },
          {
            status: 429,
            headers: { 'Retry-After': String(attemptState.retryAfterSec) },
          }
        );
      }

      return NextResponse.json(
        { error: 'That passcode is not quite right. Please try again.' },
        { status: 401 }
      );
    }

    await clearIpPasscodeAttempts(page._id.toString(), ipHash);

    const token = createUnlockToken({
      slug: page.slug,
      pageId: page._id.toString(),
      accessVersion: Number(page.accessVersion) || 1,
    });

    const response = NextResponse.json({ ok: true });
    response.cookies.set(getUnlockCookieName(page.slug), token, getUnlockCookieOptions());
    return response;
  } catch (error) {
    console.error('POST /api/surprise/[slug]/unlock error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not unlock right now.' }, { status: 500 });
  }
}
