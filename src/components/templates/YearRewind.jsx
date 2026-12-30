'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, Sparkles, X } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';
import { SmartPhoto } from '@/components/ui/SmartPhoto';
import { getRelationEyebrow } from '@/lib/designs/yearRewindCopy';
import { getYearRewindLook } from '@/components/templates/year-rewind/yearRewindLooks';
import {
  FireworkBurst,
  YearRewindAmbient,
  YearRewindTopArt,
} from '@/components/templates/year-rewind/YearRewindArt';

function RewindLightbox({ photos, index, look, onClose, onNavigate }) {
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onNavigate(1);
      if (event.key === 'ArrowLeft') onNavigate(-1);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onNavigate]);

  const photo = photos[index];
  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo"
        style={{ backgroundColor: look.surface, color: look.text, borderColor: look.surfaceBorder }}
        className="absolute right-4 top-4 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{ backgroundColor: look.bg, borderColor: look.surfaceBorder, color: look.text }}
        className="flex max-h-[85dvh] w-full max-w-lg flex-col gap-3 rounded-2xl border p-3"
      >
        <SmartPhoto
          key={photo.id || index}
          src={photo.url || photo.previewUrl}
          alt={photo.caption || `2026 memory ${index + 1}`}
          className="h-[58dvh] w-full rounded-xl"
          placeholderStyle={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
          eager
        />

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous photo"
            style={{ borderColor: look.surfaceBorder, color: look.text }}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border px-3.5 text-xs font-medium"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Prev
          </button>

          <div className="min-w-0 flex-1 text-center">
            {photo.caption ? (
              <p className="truncate font-script text-xl" style={{ color: look.accent }}>
                {photo.caption}
              </p>
            ) : null}
            <p className="text-[11px]" style={{ color: look.muted }}>
              {index + 1} / {photos.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next photo"
            style={{ borderColor: look.surfaceBorder, color: look.text }}
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border px-3.5 text-xs font-medium"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Year Rewind — New Year one-scroll template (360px mobile first).
 * Distinct visual looks switch automatically by recipientType:
 * - partner: plum, rose gold, heart fireworks
 * - friend: electric midnight, neon, confetti
 * - family: warm gold, lamps, soft sparks
 */
export function YearRewind({
  data = {},
  photos = [],
  reasons = [],
  mode = 'full',
  footerAction = null,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isPageVisible = usePageVisible();
  const fireworksRef = useRef(null);
  const fireworksInView = useInViewport(fireworksRef);
  const embedded = mode === 'embedded';

  const recipientType = data.recipientType || 'partner';
  const recipientRelation = data.recipientRelation || '';
  const recipientName = data.recipientName?.trim() || 'Someone special';
  const senderName = data.senderName?.trim() || '';
  const headline = data.headline?.trim() || 'Thank you for every moment of 2026';
  const message =
    data.message?.trim() ||
    'Every small memory this year meant more because you were part of it. Wishing you a gentle, joyful 2027.';
  const finalRevealText =
    data.finalRevealText?.trim() || 'Here is to everything waiting for us in 2027.';

  const look = getYearRewindLook(recipientType);
  const relationEyebrow = getRelationEyebrow(recipientType, recipientRelation);

  const safePhotos = useMemo(() => (Array.isArray(photos) ? photos.slice(0, 30) : []), [photos]);
  const safeNotes = useMemo(
    () => (Array.isArray(reasons) ? reasons.map((r) => String(r || '').trim()).filter(Boolean) : []),
    [reasons]
  );

  const [burstCount, setBurstCount] = useState(0);
  const [burstActive, setBurstActive] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const runAmbient = isPageVisible && !shouldReduceMotion;

  function triggerFireworks() {
    setBurstCount((c) => c + 1);
    setBurstActive(true);
  }

  function handleNavigate(step) {
    if (safePhotos.length === 0) return;
    setLightboxIndex((prev) => ((prev ?? 0) + step + safePhotos.length) % safePhotos.length);
  }

  function handleReplay() {
    setLightboxIndex(null);
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  }

  return (
    <div
      className={`relative overflow-x-clip ${embedded ? 'max-h-[560px] overflow-y-auto' : 'min-h-dvh'}`}
      style={{
        backgroundColor: look.bg,
        backgroundImage: look.bgGradient,
        color: look.text,
      }}
    >
      <YearRewindAmbient look={look} animate={runAmbient} embedded={embedded} />

      <main className="relative z-10 mx-auto w-full max-w-[520px]">
        {/* 1. Cover */}
        <section
          className={`relative flex flex-col items-center justify-center px-5 pb-12 pt-20 text-center ${
            embedded ? 'min-h-[520px]' : 'min-h-dvh'
          }`}
        >
          <YearRewindTopArt look={look} animate={runAmbient} />

          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-xs font-semibold uppercase tracking-[0.22em]"
            style={{ color: look.accent }}
          >
            {relationEyebrow}
          </motion.p>

          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-1 text-[11px] font-semibold tracking-[0.18em]"
            style={{ borderColor: look.surfaceBorder, backgroundColor: look.surface, color: look.accent }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            2026 REWIND
          </motion.div>

          <motion.h1
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55 }}
            className="mt-5 max-w-full break-words font-display text-5xl font-semibold leading-[1.02] tracking-tight sm:text-6xl"
          >
            {recipientName}
          </motion.h1>

          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="mt-4 max-w-sm break-words font-script text-3xl leading-snug sm:text-4xl"
            style={{ color: look.accent }}
          >
            {headline}
          </motion.p>

          <motion.div
            animate={runAmbient ? { y: [0, 7, 0] } : { y: 0 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="mt-12 flex flex-col items-center gap-1"
            style={{ color: look.muted }}
          >
            <span className="font-script text-xl">scroll to rewind 2026</span>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 4 V19 M6 13 L12 19 L18 13"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </section>

        {/* 2. 2026 Photo Rewind */}
        <section className="px-4 py-14" aria-labelledby="rewind-photos-heading">
          <div className="mb-8 text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: look.accent }}>
              Film reel
            </p>
            <h2
              id="rewind-photos-heading"
              className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              Our 2026 moments
            </h2>
          </div>

          {safePhotos.length === 0 ? (
            <div
              className="rounded-2xl border border-dashed px-5 py-10 text-center text-sm"
              style={{ borderColor: look.surfaceBorder, color: look.muted }}
            >
              Add photos to build your 2026 rewind reel.
            </div>
          ) : (
            <div className="space-y-6">
              {safePhotos.map((photo, idx) => {
                const hasDims =
                  Number.isFinite(photo.width) &&
                  photo.width > 0 &&
                  Number.isFinite(photo.height) &&
                  photo.height > 0;
                return (
                  <motion.button
                    key={photo.id || idx}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45 }}
                    className="group block w-full overflow-hidden rounded-2xl border p-2.5 text-left transition-transform hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-4"
                    style={{
                      backgroundColor: look.surface,
                      borderColor: look.surfaceBorder,
                      outlineColor: look.accent,
                    }}
                  >
                    <div className="mb-2 flex items-center justify-between px-1 text-[10px] font-medium uppercase tracking-[0.16em]" style={{ color: look.muted }}>
                      <span>Frame {String(idx + 1).padStart(2, '0')}</span>
                      <span>{photo.milestoneDate || '2026'}</span>
                    </div>

                    <div
                      className="w-full overflow-hidden rounded-xl"
                      style={
                        hasDims
                          ? { aspectRatio: `${photo.width} / ${photo.height}` }
                          : { aspectRatio: '4 / 3' }
                      }
                    >
                      <SmartPhoto
                        src={photo.url || photo.previewUrl}
                        alt={photo.caption || `2026 memory ${idx + 1}`}
                        className="h-full w-full"
                        placeholderStyle={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
                        eager={idx < 2}
                      />
                    </div>

                    {photo.caption ? (
                      <p className="mt-2.5 break-words px-1 font-script text-2xl leading-snug" style={{ color: look.text }}>
                        {photo.caption}
                      </p>
                    ) : null}
                  </motion.button>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Thank-you notes (reuses reasons field) */}
        {safeNotes.length > 0 ? (
          <section className="px-4 py-14" aria-labelledby="rewind-notes-heading">
            <div className="mb-7 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: look.accent }}>
                Little gratitudes
              </p>
              <h2
                id="rewind-notes-heading"
                className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl"
              >
                Thank you for…
              </h2>
            </div>

            <div className="space-y-3.5">
              {safeNotes.map((note, idx) => (
                <motion.div
                  key={idx}
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: idx % 2 === 0 ? -16 : 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="flex items-start gap-3.5 rounded-2xl border p-4"
                  style={{ backgroundColor: look.surface, borderColor: look.surfaceBorder }}
                >
                  <span
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{ backgroundColor: look.accent, color: look.accentContrast }}
                  >
                    {idx + 1}
                  </span>
                  <p className="break-words pt-1 text-sm leading-relaxed sm:text-base">{note}</p>
                </motion.div>
              ))}
            </div>
          </section>
        ) : null}

        {/* 4. Fireworks into 2027 */}
        <section
          ref={fireworksRef}
          className="relative overflow-hidden px-4 py-20 text-center"
          aria-labelledby="rewind-2027-heading"
        >
          <FireworkBurst
            look={look}
            active={(burstActive || (fireworksInView && isPageVisible)) && !shouldReduceMotion}
            originClass="left-1/4 top-1/4"
            burstKey={`l-${burstCount}`}
          />
          <FireworkBurst
            look={look}
            active={(burstActive || (fireworksInView && isPageVisible)) && !shouldReduceMotion}
            originClass="left-3/4 top-1/3"
            burstKey={`r-${burstCount}`}
          />

          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            className="text-xs font-semibold uppercase tracking-[0.22em]"
            style={{ color: look.muted }}
          >
            2026 →
          </motion.p>

          <motion.h2
            id="rewind-2027-heading"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            onViewportEnter={() => setBurstActive(true)}
            transition={{ duration: 0.55 }}
            className="mt-2 font-display text-7xl font-bold leading-none tracking-tight sm:text-8xl"
            style={{
              color: look.accent,
              textShadow: `0 0 36px ${look.glow}`,
            }}
          >
            2027
          </motion.h2>

          <p className="mx-auto mt-5 max-w-sm break-words font-script text-3xl leading-snug sm:text-4xl">
            {finalRevealText}
          </p>

          <button
            type="button"
            onClick={triggerFireworks}
            className="mt-7 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{
              backgroundColor: look.accent,
              color: look.accentContrast,
              outlineColor: look.text,
            }}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {look.id === 'partner'
              ? 'Launch heart fireworks'
              : look.id === 'friend'
                ? 'Pop confetti burst'
                : 'Light up golden sparks'}
          </button>
        </section>

        {/* 5. Message */}
        <section className="px-4 pb-20 pt-8">
          <div
            className="rounded-3xl border p-6 sm:p-8"
            style={{ backgroundColor: look.surface, borderColor: look.surfaceBorder }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em]" style={{ color: look.accent }}>
              For the year ahead
            </p>
            <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed sm:text-base">
              {message}
            </p>
            {senderName ? (
              <p className="mt-6 break-words text-right font-script text-3xl" style={{ color: look.accent }}>
                — {senderName}
              </p>
            ) : null}
          </div>

          <div className="mt-8 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2 text-xs font-semibold transition-opacity hover:opacity-85"
              style={{ borderColor: look.surfaceBorder, color: look.text }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay rewind
            </button>

            {footerAction ? <div className="pt-2">{footerAction}</div> : null}
          </div>
        </section>
      </main>

      {lightboxIndex !== null ? (
        <RewindLightbox
          photos={safePhotos}
          index={lightboxIndex}
          look={look}
          onClose={() => setLightboxIndex(null)}
          onNavigate={handleNavigate}
        />
      ) : null}
    </div>
  );
}