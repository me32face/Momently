'use client';

import { useMemo, useRef } from 'react';
import { getLastNightVersion } from '@/components/templates/last-night/lastNightVersions';
import { Scene1Opening } from '@/components/templates/last-night/Scene1Opening';
import { Scene2LookBack } from '@/components/templates/last-night/Scene2LookBack';
import { Scene3ThankYou } from '@/components/templates/last-night/Scene3ThankYou';
import { Scene5Midnight } from '@/components/templates/last-night/Scene5Midnight';
import { Scene6Dawn } from '@/components/templates/last-night/Scene6Dawn';

/**
 * Live "The Last Night of 2026" template connected to `year_rewind`.
 * - Maps partner -> Partner, friend -> Best friend, family -> Parents/Family (universal wording).
 * - "Let go" effigy scene is intentionally turned OFF on live pages.
 * - Never injects demo text or demo photos; hides empty scenes automatically.
 * - Existing saved Year Rewind pages render seamlessly with the same DB fields.
 */
export function LastNightOf2026({
  data = {},
  photos = [],
  reasons = [],
  mode = 'full',
  footerAction = null,
}) {
  const containerRef = useRef(null);
  const embedded = mode === 'embedded';

  const recipientType = data.recipientType || 'partner';
  const mappedVersionId =
    recipientType === 'friend' ? 'friend' : recipientType === 'family' ? 'parents' : 'partner';
  const baseVersion = getLastNightVersion(mappedVersionId);

  // Use wording that fits ANY family member (mum, dad, sibling, cousin, parents)
  const version =
    recipientType === 'family'
      ? {
          ...baseVersion,
          label: 'Family',
          lookBackTitle: 'Moments together',
          lookBackEyebrow: 'Gratitude for 2026',
          thankYouHeading: 'For everything',
          midnightSubtitle: 'Lamps lit for a gentle 2027',
        }
      : baseVersion;

  const recipientName = data.recipientName?.trim() || 'Someone special';
  const senderName = data.senderName?.trim() || '';
  const headline = data.headline?.trim() || '';
  const message = data.message?.trim() || '';
  const finalRevealText = data.finalRevealText?.trim() || '';

  const safePhotos = useMemo(() => (Array.isArray(photos) ? photos.slice(0, 30) : []), [photos]);
  const safeNotes = useMemo(
    () => (Array.isArray(reasons) ? reasons.map((r) => String(r || '').trim()).filter(Boolean) : []),
    [reasons]
  );

  function scrollToId(id) {
    const root = containerRef.current;
    const target = root?.querySelector(`[data-scene="${id}"]`) || document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const nextAfterOpening =
    safePhotos.length > 0 ? 'lookback' : message ? 'thankyou' : 'midnight';
  const nextAfterLookBack = message ? 'thankyou' : 'midnight';

  return (
    <div
      ref={containerRef}
      className={`overflow-x-clip bg-[#0d0808] ${
        embedded ? 'max-h-[580px] overflow-y-auto' : 'min-h-dvh'
      }`}
    >
      {/* Scene 1 — 11:59 */}
      <div data-scene="opening">
        <Scene1Opening
          version={version}
          recipientName={recipientName}
          headline={headline}
          embedded={embedded}
          onComplete={() => scrollToId(nextAfterOpening)}
          onSkip={() => scrollToId(nextAfterOpening)}
        />
      </div>

      {/* Scene 2 — Look back (hidden when 0 photos) */}
      {safePhotos.length > 0 ? (
        <div data-scene="lookback">
          <Scene2LookBack
            version={version}
            photos={safePhotos}
            onSkip={() => scrollToId(nextAfterLookBack)}
          />
        </div>
      ) : null}

      {/* Scene 3 — Thank you sealed envelope (hidden when message is empty) */}
      {message ? (
        <div data-scene="thankyou">
          <Scene3ThankYou
            version={version}
            recipientName={recipientName}
            body={message}
            senderName={senderName}
            embedded={embedded}
            onSkip={() => scrollToId('midnight')}
          />
        </div>
      ) : null}

      {/* Scene 4 ("Let go" effigy) is intentionally OFF on live pages */}

      {/* Scene 5 — Midnight fireworks */}
      <div data-scene="midnight">
        <Scene5Midnight
          version={version}
          recipientName={recipientName}
          revealText={finalRevealText}
          embedded={embedded}
        />
      </div>

      {/* Scene 6 — Dawn (lanterns shown ONLY for user's real thank-you notes) */}
      <div data-scene="dawn">
        <Scene6Dawn
          version={version}
          recipientName={recipientName}
          wishes={safeNotes}
          finalMessage={finalRevealText}
          senderName={senderName}
          footerAction={footerAction}
          embedded={embedded}
          onReplay={() => scrollToId('opening')}
        />
      </div>
    </div>
  );
}