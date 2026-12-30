'use client';

import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { SmartPhoto } from '@/components/ui/SmartPhoto';
import { PartyGiftCover } from '@/components/templates/party/PartyGiftCover';
import { PartyWishSection } from '@/components/templates/party/PartyWishSection';
import { PartyBalloonsSection } from '@/components/templates/party/PartyBalloonsSection';
import { PartyCakeSection } from '@/components/templates/party/PartyCakeSection';
import { PartyPhotoLightbox } from '@/components/templates/party/PartyPhotoLightbox';
import {
  BurstConfetti,
  EdgeConfettiLayer,
  LightningSticker,
  PARTY_COLORS,
  PartyHatSticker,
  SmileySticker,
  StarSticker,
  STICKER_CARD_STYLE,
  WashiTapeStrip,
  WavyEdge,
} from '@/components/templates/party/PartyStickers';

const WALL_TILTS = [-2.5, 2.2, 1.8, -2.8, -1.6, 2.6];
const WALL_TAPES = [
  PARTY_COLORS.pink,
  PARTY_COLORS.teal,
  PARTY_COLORS.marigold,
  PARTY_COLORS.coral,
];

/**
 * Party Pop: loud, funny, handmade sticker-book birthday surprise template.
 * One tap opens the gift, then one continuous scroll (no Next buttons, no scroll hijacking).
 */
export function PartyPop({
  recipientName = 'Friend',
  senderName = '',
  headline = 'Another lap around the sun!',
  message = '',
  finalRevealText = 'May your cake stay tall and your Wi-Fi stay fast.',
  photos = [],
  mode = 'full',
  footerAction = null,
}) {
  const shouldReduceMotion = useReducedMotion();
  const embedded = mode === 'embedded';

  const [isOpened, setIsOpened] = useState(false);
  const [poppedIds, setPoppedIds] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [cakeResetKey, setCakeResetKey] = useState(0);
  const [endBurstActive, setEndBurstActive] = useState(false);

  const safePhotos = useMemo(() => (Array.isArray(photos) ? photos.slice(0, 30) : []), [photos]);
  const balloonPhotos = useMemo(() => safePhotos.slice(0, 6), [safePhotos]);
  const wallPhotos = useMemo(
    () => (safePhotos.length > 6 ? safePhotos.slice(6) : balloonPhotos),
    [safePhotos, balloonPhotos]
  );

  const paragraphs = useMemo(() => {
    const cleaned = String(message || '').trim();
    if (!cleaned) return [];
    const byDouble = cleaned.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
    if (byDouble.length > 1) return byDouble;
    return cleaned.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  }, [message]);

  function handlePop(photoId) {
    setPoppedIds((prev) => (prev.includes(photoId) ? prev : [...prev, photoId]));
  }

  function handlePopAll() {
    setPoppedIds(balloonPhotos.map((p) => p.id));
  }

  function handleOpenPhotoById(photoId) {
    const idx = safePhotos.findIndex((p) => p.id === photoId);
    if (idx !== -1) setLightboxIndex(idx);
  }

  function handleNavigateLightbox(step) {
    if (safePhotos.length === 0) return;
    setLightboxIndex((prev) => {
      if (prev === null) return 0;
      return (prev + step + safePhotos.length) % safePhotos.length;
    });
  }

  function handleReplay() {
    setIsOpened(false);
    setPoppedIds([]);
    setLightboxIndex(null);
    setEndBurstActive(false);
    setCakeResetKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  }

  if (!isOpened) {
    return (
      <div
        className={embedded ? 'relative max-h-[560px] overflow-y-auto overflow-x-clip' : 'min-h-dvh'}
        style={{
          fontFamily: 'var(--font-nunito), sans-serif',
          backgroundColor: PARTY_COLORS.marigold,
          color: PARTY_COLORS.plum,
        }}
      >
        <PartyGiftCover
          recipientName={recipientName}
          onOpened={() => setIsOpened(true)}
          embedded={embedded}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-x-clip ${
        embedded ? 'max-h-[560px] overflow-y-auto' : 'min-h-dvh'
      }`}
      style={{
        fontFamily: 'var(--font-nunito), sans-serif',
        backgroundColor: PARTY_COLORS.cream,
        color: PARTY_COLORS.plum,
      }}
    >
      {/* Subtle confetti strictly along outer screen edges */}
      <EdgeConfettiLayer embedded={embedded} />

      <main className="relative z-10">
        {/* Section 2: The wish */}
        <PartyWishSection recipientName={recipientName} headline={headline} embedded={embedded} />

        <WavyEdge topColor={PARTY_COLORS.cream} bottomColor={PARTY_COLORS.teal} />

        {/* Section 3: Pop the balloons */}
        <PartyBalloonsSection
          photos={balloonPhotos}
          poppedIds={poppedIds}
          onPop={handlePop}
          onPopAll={handlePopAll}
          onOpenPhoto={handleOpenPhotoById}
        />

        <WavyEdge topColor={PARTY_COLORS.teal} bottomColor={PARTY_COLORS.cream} flip />

        {/* Section 4: The message (speech-bubble card) */}
        <section
          className="relative overflow-hidden px-4 py-16"
          style={{ backgroundColor: PARTY_COLORS.cream, color: PARTY_COLORS.plum }}
        >
          <StarSticker
            size={42}
            fill={PARTY_COLORS.teal}
            className="pointer-events-none absolute left-2 top-8 rotate-12"
          />
          <LightningSticker
            size={36}
            fill={PARTY_COLORS.coral}
            className="pointer-events-none absolute bottom-10 right-2 -rotate-12"
          />

          <div className="relative z-10 mx-auto w-full max-w-[520px]">
            <h2
              className="mb-7 text-center font-bold leading-tight -rotate-1"
              style={{
                fontFamily: 'var(--font-fredoka), sans-serif',
                fontSize: 'clamp(1.85rem, 8vw, 2.5rem)',
                color: PARTY_COLORS.plum,
              }}
            >
              A quick note (no crying)
            </h2>

            <div className="relative">
              {/* Party hat sticker perched on corner */}
              <PartyHatSticker
                size={64}
                className="pointer-events-none absolute -right-2 -top-10 z-20 rotate-12"
              />

              {/* Speech-bubble card */}
              <div
                className="relative rounded-3xl p-6 sm:p-8"
                style={{
                  backgroundColor: '#FFFFFF',
                  color: PARTY_COLORS.plum,
                  ...STICKER_CARD_STYLE,
                }}
              >
                <div className="space-y-4 text-left text-base font-semibold leading-relaxed sm:text-lg">
                  {paragraphs.map((para, idx) => (
                    <motion.p
                      key={idx}
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.25 }
                          : { delay: idx * 0.08, duration: 0.38, ease: [0.22, 1, 0.36, 1] }
                      }
                      className="break-words"
                    >
                      {para}
                    </motion.p>
                  ))}
                </div>

                {senderName?.trim() ? (
                  <p className="mt-6 break-words text-right font-script text-3xl font-bold text-[#251B2E]">
                    — {senderName}
                  </p>
                ) : null}

                {/* Speech-bubble tail */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 46 32"
                  className="absolute -bottom-[26px] left-10 h-8 w-12"
                  fill="none"
                >
                  <path d="M4 0 L42 0 L8 28 Z" fill="#FFFFFF" />
                  <path
                    d="M4 0 L8 28 L42 0"
                    stroke={PARTY_COLORS.plum}
                    strokeWidth="3.2"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </svg>
              </div>
            </div>
          </div>
        </section>

        <WavyEdge topColor={PARTY_COLORS.cream} bottomColor={PARTY_COLORS.marigold} />

        {/* Section 5: Cake */}
        <PartyCakeSection key={cakeResetKey} finalRevealText={finalRevealText} />

        <WavyEdge topColor={PARTY_COLORS.marigold} bottomColor={PARTY_COLORS.cream} flip />

        {/* Section 6: Photo wall and ending */}
        <section
          className="relative overflow-hidden px-4 pb-20 pt-14"
          style={{ backgroundColor: PARTY_COLORS.cream, color: PARTY_COLORS.plum }}
        >
          <div className="relative z-10 mx-auto w-full max-w-[520px]">
            <h2
              className="text-center font-bold leading-tight rotate-1"
              style={{
                fontFamily: 'var(--font-fredoka), sans-serif',
                fontSize: 'clamp(1.9rem, 8.5vw, 2.65rem)',
                color: PARTY_COLORS.plum,
              }}
            >
              The evidence wall
            </h2>
            <p className="mt-2 text-center font-script text-2xl font-semibold text-[#251B2E]/85">
              Tap any photo to zoom in
            </p>

            {/* Two-column polaroid wall */}
            {wallPhotos.length > 0 ? (
              <div className="mt-9 grid grid-cols-2 items-start gap-x-4 gap-y-7">
                {wallPhotos.map((photo, idx) => {
                  const tilt = WALL_TILTS[idx % WALL_TILTS.length];
                  const tape = WALL_TAPES[idx % WALL_TAPES.length];
                  const slideFrom = idx % 2 === 0 ? -28 : 28;
                  const hasDims =
                    Number.isFinite(photo.width) &&
                    photo.width > 0 &&
                    Number.isFinite(photo.height) &&
                    photo.height > 0;

                  return (
                    <motion.button
                      key={photo.id || idx}
                      type="button"
                      onClick={() => handleOpenPhotoById(photo.id)}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, x: slideFrom, rotate: tilt * 1.6 }
                      }
                      whileInView={{ opacity: 1, x: 0, rotate: tilt }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.25 }
                          : { type: 'spring', stiffness: 260, damping: 18 }
                      }
                      aria-label={photo.caption ? `Open photo: ${photo.caption}` : `Open photo ${idx + 1}`}
                      className={`relative w-full rounded-sm p-2 pb-3 text-left transition-transform hover:scale-[1.03] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#251B2E] ${
                        idx % 2 === 1 ? 'mt-5' : ''
                      }`}
                      style={{
                        backgroundColor: '#FFFFFF',
                        ...STICKER_CARD_STYLE,
                      }}
                    >
                      <WashiTapeStrip
                        color={tape}
                        className={`absolute -top-2.5 left-1/2 -translate-x-1/2 ${
                          idx % 2 === 0 ? '-rotate-3' : 'rotate-3'
                        }`}
                      />
                      <div
                        className="w-full overflow-hidden rounded-[2px] border-2 border-[#251B2E] bg-[#fffaf2]"
                        style={
                          hasDims
                            ? { aspectRatio: `${photo.width} / ${photo.height}` }
                            : { aspectRatio: '4 / 3' }
                        }
                      >
                        <SmartPhoto
                          src={photo.url || photo.previewUrl}
                          alt={photo.caption || `Party memory ${idx + 1}`}
                          className="h-full w-full"
                          placeholderStyle={{ backgroundColor: '#f3e7d6' }}
                          eager={false}
                        />
                      </div>
                      {photo.caption ? (
                        <p className="mt-2 break-words text-center font-script text-xl font-semibold leading-tight text-[#251B2E]">
                          {photo.caption}
                        </p>
                      ) : null}
                    </motion.button>
                  );
                })}
              </div>
            ) : null}

            {/* Closing sticker */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.86, opacity: 0, rotate: -3 }}
              whileInView={{ scale: 1, opacity: 1, rotate: -1.5 }}
              viewport={{ once: true, amount: 0.4 }}
              onViewportEnter={() => setEndBurstActive(true)}
              transition={
                shouldReduceMotion
                  ? { duration: 0.25 }
                  : { type: 'spring', stiffness: 280, damping: 16 }
              }
              className="relative mx-auto mt-16 max-w-md rounded-3xl px-6 py-8 text-center"
              style={{
                backgroundColor: PARTY_COLORS.pink,
                color: PARTY_COLORS.plum,
                ...STICKER_CARD_STYLE,
              }}
            >
              <BurstConfetti active={endBurstActive} originClass="left-1/2 top-4" />
              <SmileySticker
                size={52}
                fill={PARTY_COLORS.marigold}
                className="pointer-events-none absolute -left-4 -top-6 -rotate-12"
              />
              <StarSticker
                size={46}
                fill={PARTY_COLORS.teal}
                className="pointer-events-none absolute -bottom-5 -right-3 rotate-12"
              />

              <p
                className="font-bold leading-tight"
                style={{
                  fontFamily: 'var(--font-fredoka), sans-serif',
                  fontSize: 'clamp(1.65rem, 7vw, 2.25rem)',
                  color: PARTY_COLORS.plum,
                }}
              >
                Another year older.
                <br />
                Still not wiser.
              </p>

              <button
                type="button"
                onClick={handleReplay}
                className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-extrabold transition-transform active:translate-x-[3px] active:translate-y-[3px]"
                style={{
                  backgroundColor: PARTY_COLORS.cream,
                  color: PARTY_COLORS.plum,
                  ...STICKER_CARD_STYLE,
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Replay
              </button>
            </motion.div>

            {footerAction ? (
              <div className="mt-10 flex justify-center">{footerAction}</div>
            ) : null}
          </div>
        </section>
      </main>

      {/* Full-screen photo lightbox */}
      {lightboxIndex !== null ? (
        <PartyPhotoLightbox
          photos={safePhotos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={handleNavigateLightbox}
        />
      ) : null}
    </div>
  );
}