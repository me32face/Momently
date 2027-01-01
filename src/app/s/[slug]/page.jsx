import { cookies } from 'next/headers';
import Link from 'next/link';
import { ShieldOff } from 'lucide-react';
import { connectDB } from '@/lib/db';
import { isBeforeRevealTime } from '@/lib/security/rateLimit';
import { getUnlockCookieName, verifyUnlockToken } from '@/lib/security/unlockToken';
import { OCCASIONS } from '@/lib/constants';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { Theme } from '@/models/Theme';
import { CountdownGate } from '@/components/surprise/CountdownGate';
import { PasscodeGate } from '@/components/surprise/PasscodeGate';
import { ReportButton } from '@/components/surprise/ReportModal';
import { MidnightEnvelope } from '@/components/templates/MidnightEnvelope';
import { BlushLoveStory } from '@/components/templates/BlushLoveStory';
import { PartyPop } from '@/components/templates/PartyPop';
import { LastNightOf2026 } from '@/components/templates/LastNightOf2026';
import { HerNightTemplate } from '@/components/templates/HerNightTemplate';

export const dynamic = 'force-dynamic';

const OCCASION_LABELS = new Map(OCCASIONS.map((o) => [o.id, o.label]));

export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    await connectDB();
    // Safe projection: NEVER includes message, headline, senderName, or photos in metadata.
    const page = await Page.findOne({ slug, status: 'published', isDisabled: false })
      .select('recipientName occasion')
      .lean();

    if (!page) {
      return {
        title: 'Momently',
        robots: { index: false, follow: false, nocache: true },
      };
    }

    const occasionLabel = OCCASION_LABELS.get(page.occasion) || 'Celebration';
    const title = `A ${occasionLabel.toLowerCase()} surprise for ${page.recipientName}`;
    return {
      title,
      description: 'Open this private surprise memory page on Momently.',
      robots: { index: false, follow: false, nocache: true },
      openGraph: {
        title,
        description: 'A private surprise page waiting to be opened.',
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description: 'A private surprise page waiting to be opened.',
      },
    };
  } catch {
    return {
      title: 'Momently',
      robots: { index: false, follow: false, nocache: true },
    };
  }
}

function UnavailableView() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center bg-[var(--bg)] px-5 py-12 text-center text-[var(--text)]">
      <div className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-7">
        <ShieldOff className="mx-auto h-7 w-7 text-[var(--muted)]" aria-hidden="true" />
        <h1 className="mt-4 font-display text-3xl font-semibold">Page unavailable</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          This surprise link may have been removed or is currently unavailable.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)]"
        >
          Go to Momently
        </Link>
      </div>
    </main>
  );
}

export default async function SurprisePage({ params }) {
  const { slug } = await params;
  await connectDB();

  // First query fetches ONLY non-sensitive gating fields so nothing private leaks
  // before the countdown finishes and passcode is verified.
  const gatePage = await Page.findOne({ slug, status: 'published' })
    .select(
      '_id slug recipientName occasion templateId themeSlug showCountdown revealAt isDisabled accessVersion'
    )
    .lean();

  if (!gatePage || gatePage.isDisabled) {
    return <UnavailableView />;
  }

  const themeDoc = await Theme.findOne({ slug: gatePage.themeSlug })
    .select('slug name palette fonts background motion decorations experience')
    .lean();

  const theme = themeDoc
    ? {
        slug: themeDoc.slug,
        name: themeDoc.name,
        palette: themeDoc.palette,
        fonts: themeDoc.fonts,
        background: themeDoc.background,
        motion: themeDoc.motion,
        decorations: themeDoc.decorations,
        experience: themeDoc.experience || null,
      }
    : null;

  // GATE 1: Countdown — server sends ONLY recipientName, occasion, revealAtIso, and theme.
  if (isBeforeRevealTime(gatePage)) {
    return (
      <CountdownGate
        slug={gatePage.slug}
        recipientName={gatePage.recipientName}
        occasion={gatePage.occasion}
        revealAtIso={new Date(gatePage.revealAt).toISOString()}
        theme={theme}
      />
    );
  }

  // GATE 2: Passcode — requires valid unlock cookie matching current accessVersion.
  const cookieStore = await cookies();
  const token = cookieStore.get(getUnlockCookieName(gatePage.slug))?.value;
  const accessVersion = Number(gatePage.accessVersion) || 1;
  const unlocked = verifyUnlockToken(token, {
    slug: gatePage.slug,
    pageId: gatePage._id.toString(),
    accessVersion,
  });

  if (!unlocked) {
    return (
      <PasscodeGate
        slug={gatePage.slug}
        recipientName={gatePage.recipientName}
        occasion={gatePage.occasion}
        theme={theme}
      />
    );
  }

  // UNLOCKED: fetch private content (including reasons) and versioned streaming photo URLs.
  const [contentPage, photoDocs] = await Promise.all([
    Page.findById(gatePage._id)
      .select(
        'recipientName recipientType recipientRelation senderName headline message finalRevealText reasons herNight occasion'
      )
      .lean(),
    Photo.find({ pageId: gatePage._id }).sort({ order: 1, createdAt: 1 }).lean(),
  ]);

  if (!contentPage) {
    return <UnavailableView />;
  }

  const photos = photoDocs.map((photo) => ({
    id: photo._id.toString(),
    width: photo.width,
    height: photo.height,
    caption: photo.caption || '',
    milestoneDate: photo.milestoneDate || '',
    selectedForHeart: Boolean(photo.selectedForHeart),
    photoRole: photo.photoRole || 'standard',
    // Versioned URL changes immediately whenever passcode changes or page is disabled.
    previewUrl: `/api/surprise/${encodeURIComponent(gatePage.slug)}/photos/${photo._id.toString()}?v=${accessVersion}`,
  }));

  const pageData = {
    occasion: contentPage.occasion,
    recipientType: contentPage.recipientType || 'partner',
    recipientRelation: contentPage.recipientRelation || '',
    recipientName: contentPage.recipientName,
    senderName: contentPage.senderName || '',
    headline: contentPage.headline || '',
    message: contentPage.message || '',
    finalRevealText: contentPage.finalRevealText || '',
    herNight: contentPage.herNight || null,
  };

  if (gatePage.templateId === 'blush_love_story') {
    return (
      <BlushLoveStory
        data={pageData}
        photos={photos}
        reasons={Array.isArray(contentPage.reasons) ? contentPage.reasons.filter(Boolean) : []}
        mode="full"
        footerAction={<ReportButton slug={gatePage.slug} />}
      />
    );
  }

  if (gatePage.templateId === 'party_pop') {
    return (
      <PartyPop
        recipientName={pageData.recipientName}
        senderName={pageData.senderName || ''}
        headline={pageData.headline}
        message={pageData.message}
        finalRevealText={pageData.finalRevealText}
        photos={photos}
        mode="full"
        footerAction={<ReportButton slug={gatePage.slug} />}
      />
    );
  }

  if (gatePage.templateId === 'her_night') {
    return (
      <HerNightTemplate
        data={pageData}
        photos={photos}
        reasons={Array.isArray(contentPage.reasons) ? contentPage.reasons.filter(Boolean) : []}
        mode="full"
        footerAction={<ReportButton slug={gatePage.slug} />}
      />
    );
  }

  if (gatePage.templateId === 'year_rewind') {
    return (
      <LastNightOf2026
        data={pageData}
        photos={photos}
        reasons={Array.isArray(contentPage.reasons) ? contentPage.reasons.filter(Boolean) : []}
        mode="full"
        footerAction={<ReportButton slug={gatePage.slug} />}
      />
    );
  }

  return (
    <MidnightEnvelope
      data={pageData}
      theme={theme}
      photos={photos}
      mode="full"
      footerAction={<ReportButton slug={gatePage.slug} />}
    />
  );
}
