import { ImageResponse } from 'next/og';
import { connectDB } from '@/lib/db';
import { OCCASIONS } from '@/lib/constants';
import { Page } from '@/models/Page';
import { Theme } from '@/models/Theme';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const runtime = 'nodejs';

const OCCASION_LABELS = new Map(OCCASIONS.map((o) => [o.id, o.label]));

/**
 * Safe link preview image.
 * Shows ONLY the recipient's name, occasion label, and theme art colors.
 * Never includes private photos, message text, or sender details.
 */
export default async function OpenGraphImage({ params }) {
  const { slug } = await params;

  let recipientName = 'Someone special';
  let occasionLabel = 'Celebration';
  let bg = '#120f0d';
  let surface = '#1c1613';
  let text = '#f6efe4';
  let accent = '#d9a45f';
  let border = '#3b2e25';

  try {
    await connectDB();
    const page = await Page.findOne({ slug, status: 'published', isDisabled: false })
      .select('recipientName occasion themeSlug')
      .lean();

    if (page) {
      recipientName = page.recipientName || recipientName;
      occasionLabel = OCCASION_LABELS.get(page.occasion) || occasionLabel;

      const theme = await Theme.findOne({ slug: page.themeSlug })
        .select('palette')
        .lean();

      if (theme?.palette) {
        bg = theme.palette.bg || bg;
        surface = theme.palette.surface || surface;
        text = theme.palette.text || text;
        accent = theme.palette.accent || accent;
        border = theme.palette.border || border;
      }
    }
  } catch {
    // Fall back to calm default theme colors
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: bg,
          backgroundImage: `radial-gradient(circle at 50% 30%, ${accent}33 0%, ${bg} 65%)`,
          color: text,
          padding: '64px',
          fontFamily: 'serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            borderRadius: '32px',
            border: `2px solid ${border}`,
            backgroundColor: `${surface}dd`,
            padding: '48px',
          }}
        >
          <div
            style={{
              fontSize: 24,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: accent,
              marginBottom: '24px',
            }}
          >
            {occasionLabel}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 72,
              fontWeight: 700,
              textAlign: 'center',
              lineHeight: 1.1,
              maxWidth: '900px',
            }}
          >
            {`For ${recipientName}`}
          </div>
          <div
            style={{
              marginTop: '36px',
              width: '72px',
              height: '2px',
              backgroundColor: accent,
            }}
          />
          <div
            style={{
              marginTop: '28px',
              fontSize: 24,
              opacity: 0.72,
              letterSpacing: '0.08em',
            }}
          >
            Momently
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
