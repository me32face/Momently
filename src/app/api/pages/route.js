import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import { requireApiUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { ensureSeedThemes } from '@/lib/themes/seedDb';
import { hashPasscode } from '@/lib/security/passcode';
import { createPageSchema, normalizeHerNightConfig, serializeOwnerPage } from '@/lib/validation/page';
import { LIVE_TEMPLATE_IDS } from '@/lib/designs/catalog';
import {
  getEffectivePageLimit,
  releasePageSlot,
  reservePageSlot,
} from '@/lib/storage/syncCounters';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { Theme } from '@/models/Theme';
import { User } from '@/models/User';

export async function GET() {
  const { user, errorResponse } = await requireApiUser();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const pages = await Page.find({ ownerId: user.id })
      .sort({ updatedAt: -1 })
      .lean();

    const pageIds = pages.map((p) => p._id);
    const counts = await Photo.aggregate([
      { $match: { pageId: { $in: pageIds } } },
      { $group: { _id: '$pageId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    return NextResponse.json({
      pages: pages.map((page) =>
        serializeOwnerPage(page, countMap.get(page._id.toString()) || 0)
      ),
    });
  } catch (error) {
    console.error('GET /api/pages error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to load your pages.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { user, errorResponse } = await requireApiUser();
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = createPageSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues?.[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || 'Please check your page details.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (!LIVE_TEMPLATE_IDS.includes(data.templateId)) {
    return NextResponse.json(
      { error: 'Please pick one of the currently available designs.' },
      { status: 400 }
    );
  }

  let pageSlotReserved = false;

  try {
    await connectDB();
    await ensureSeedThemes();

    const dbUser = await User.findById(user.id).select('pageLimit pageCount').lean();
    const effectivePageLimit = getEffectivePageLimit(dbUser);

    const reservation = await reservePageSlot({
      userId: user.id,
      pageLimit: effectivePageLimit,
    });
    if (!reservation.ok) {
      return NextResponse.json({ error: reservation.error }, { status: 403 });
    }
    pageSlotReserved = true;

    const theme = await Theme.findOne({
      slug: data.themeSlug,
      templateId: data.templateId,
      status: 'approved',
    }).lean();

    if (!theme) {
      await releasePageSlot({ userId: user.id });
      pageSlotReserved = false;
      return NextResponse.json(
        { error: 'Please pick an approved theme for this template.' },
        { status: 400 }
      );
    }

    // Store revealAt strictly in UTC Date (null if countdown disabled)
    let revealAtDate = null;
    if (data.showCountdown && data.revealAt) {
      const parsedDate = new Date(data.revealAt);
      if (Number.isNaN(parsedDate.getTime())) {
        await releasePageSlot({ userId: user.id });
        pageSlotReserved = false;
        return NextResponse.json({ error: 'Invalid reveal date/time.' }, { status: 400 });
      }
      revealAtDate = parsedDate;
    }

    const passcodeHash = hashPasscode(data.passcode);
    const slug = nanoid(12);

    const created = await Page.create({
      ownerId: user.id,
      slug,
      occasion: data.occasion,
      recipientType: data.recipientType || 'partner',
      recipientRelation: data.recipientRelation || '',
      togetherSince: data.togetherSince ? new Date(data.togetherSince) : null,
      templateId: data.templateId,
      themeId: theme._id,
      themeSlug: theme.slug,
      language: data.language,
      status: 'published',
      recipientName: data.recipientName,
      senderName: data.senderName,
      headline: data.headline,
      message: data.message,
      finalRevealText: data.finalRevealText,
      reasons: (data.reasons || []).map((r) => r.trim()).filter(Boolean),
      herNight: normalizeHerNightConfig(data.herNight),
      showCountdown: data.showCountdown,
      revealAt: revealAtDate,
      passcodeRequired: true,
      passcodeHash,
      publishedAt: new Date(),
    });

    return NextResponse.json(
      { page: serializeOwnerPage(created, 0) },
      { status: 201 }
    );
  } catch (error) {
    if (pageSlotReserved) {
      try {
        await releasePageSlot({ userId: user.id });
      } catch {
        // Best-effort rollback
      }
    }
    console.error('POST /api/pages error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not create your page.' }, { status: 500 });
  }
}
