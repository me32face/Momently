import Link from 'next/link';
import mongoose from 'mongoose';
import { notFound } from 'next/navigation';
import { ArrowLeft, Pencil } from 'lucide-react';
import { requirePageUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { Theme } from '@/models/Theme';
import { MidnightEnvelope } from '@/components/templates/MidnightEnvelope';
import { BlushLoveStory } from '@/components/templates/BlushLoveStory';
import { PartyPop } from '@/components/templates/PartyPop';
import { LastNightOf2026 } from '@/components/templates/LastNightOf2026';
import { HerNightTemplate } from '@/components/templates/HerNightTemplate';

export const metadata = {
  title: 'Owner preview — Momently',
  robots: { index: false, follow: false },
};

/**
 * Owner-only full-screen preview of a surprise page.
 * No public access is allowed here — Step 5 adds the passcode-gated /s/[slug] page.
 */
export default async function OwnerPreviewPage({ params }) {
  const { id } = await params;
  const user = await requirePageUser(`/preview/${id}`);

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectDB();
  const page = await Page.findById(id).lean();
  if (!page || page.ownerId.toString() !== user.id) {
    notFound();
  }

  const [photoDocs, themeDoc] = await Promise.all([
    Photo.find({ pageId: page._id }).sort({ order: 1, createdAt: 1 }).lean(),
    Theme.findOne({ slug: page.themeSlug }).lean(),
  ]);

  const accessVersion = Number(page.accessVersion) || 1;
  const photos = photoDocs.map((photo) => ({
    id: photo._id.toString(),
    width: photo.width,
    height: photo.height,
    caption: photo.caption || '',
    milestoneDate: photo.milestoneDate || '',
    selectedForHeart: Boolean(photo.selectedForHeart),
    photoRole: photo.photoRole || 'standard',
    previewUrl: `/api/pages/${page._id.toString()}/photos/${photo._id.toString()}?v=${accessVersion}`,
  }));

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

  const pageData = {
    occasion: page.occasion,
    recipientType: page.recipientType || 'partner',
    recipientRelation: page.recipientRelation || '',
    recipientName: page.recipientName,
    senderName: page.senderName || '',
    headline: page.headline || '',
    message: page.message || '',
    finalRevealText: page.finalRevealText || '',
    herNight: page.herNight || null,
  };

  return (
    <div className="min-h-dvh">
      <div className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg)]/95 px-4 py-2 text-xs backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 font-medium text-[var(--muted)] hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Dashboard
          </Link>
          <span className="rounded-full bg-[var(--surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
            Private owner preview
          </span>
        </div>

        <Link
          href={`/edit/${page._id.toString()}`}
          className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 font-medium text-[var(--accent-contrast)] hover:opacity-90"
        >
          <Pencil className="h-3 w-3" aria-hidden="true" />
          Edit page
        </Link>
      </div>

      {page.templateId === 'blush_love_story' ? (
        <BlushLoveStory
          data={pageData}
          photos={photos}
          reasons={Array.isArray(page.reasons) ? page.reasons.filter(Boolean) : []}
          mode="full"
        />
      ) : page.templateId === 'party_pop' ? (
        <PartyPop
          recipientName={pageData.recipientName}
          senderName={pageData.senderName || ''}
          headline={pageData.headline}
          message={pageData.message}
          finalRevealText={pageData.finalRevealText}
          photos={photos}
          mode="full"
        />
      ) : page.templateId === 'her_night' ? (
        <HerNightTemplate
          data={pageData}
          photos={photos}
          reasons={Array.isArray(page.reasons) ? page.reasons.filter(Boolean) : []}
          mode="full"
          hasTopBar
        />
      ) : page.templateId === 'year_rewind' ? (
        <LastNightOf2026
          data={pageData}
          photos={photos}
          reasons={Array.isArray(page.reasons) ? page.reasons.filter(Boolean) : []}
          mode="full"
        />
      ) : (
        <MidnightEnvelope
          data={pageData}
          theme={theme}
          photos={photos}
          mode="full"
          hasTopBar
        />
      )}
    </div>
  );
}
