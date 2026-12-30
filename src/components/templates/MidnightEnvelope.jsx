'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Images,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { getThemeStyle } from '@/lib/themes/applyTheme';
import { resolveThemeExperience } from '@/lib/themes/schema';
import { OCCASIONS } from '@/lib/constants';
import { SmartPhoto } from '@/components/ui/SmartPhoto';
import { BackgroundEffects } from '@/components/themes/effects/BackgroundEffects';
import { RoseBloomFinale } from '@/components/themes/effects/RoseBloomFinale';
import { ThemeAudioToggle } from '@/components/themes/effects/ThemeAudioToggle';

const OCCASION_LABELS = new Map(OCCASIONS.map((o) => [o.id, o.label]));
const AUTO_ADVANCE_MS = 5000;
const SWIPE_THRESHOLD_PX = 45;

const STAGES = {
  SEALED: 'sealed',
  OPENING: 'opening',
  GREETING: 'greeting',
  LETTER: 'letter',
  PHOTOS: 'photos',
  REVEAL: 'reveal',
  GALLERY: 'gallery',
};

/**
 * Shared Midnight Envelope template used identically in the live 360px preview,
 * the replayable theme demo, and the real surprise page.
 *
 * Reads validated theme `experience` slots so each theme feels distinct while
 * keeping existing pages (like Candlelit Obsidian) working smoothly.
 */
export function MidnightEnvelope({
  data,
  theme,
  photos = [],
  mode = 'full', // 'full' | 'embedded'
  hasTopBar = false,
  footerAction = null,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isEmbedded = mode === 'embedded';

  const experience = useMemo(() => resolveThemeExperience(theme), [theme]);
  const isBirthday = data?.occasion === 'birthday';
  const showBirthdayGreetingBeat =
    experience.greetingBeat === 'birthday-headline' && isBirthday;
  const isSilkTransition = experience.photoTransition === 'silk-dissolve';

  const [stage, setStage] = useState(STAGES.SEALED);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(Boolean(shouldReduceMotion));
  const [preloadedMap, setPreloadedMap] = useState({});
  const [currentLoaded, setCurrentLoaded] = useState(false);

  const preloadCacheRef = useRef(new Map());
  const pointerStartRef = useRef(null);
  const didSwipeRef = useRef(false);

  const safePhotos = useMemo(() => (Array.isArray(photos) ? photos : []), [photos]);
  const hasPhotos = safePhotos.length > 0;
  const clampedPhotoIndex =
    safePhotos.length > 0 ? Math.min(photoIndex, safePhotos.length - 1) : 0;
  const currentPhoto = hasPhotos ? safePhotos[clampedPhotoIndex] : null;
  const currentPhotoUrl = currentPhoto?.previewUrl || '';
  const isCurrentPreloaded = Boolean(currentPhotoUrl && preloadedMap[currentPhotoUrl]);
  const isCurrentReady = isCurrentPreloaded || currentLoaded;

  const themeVars = theme ? getThemeStyle(theme) : {};
  const occasionLabel = OCCASION_LABELS.get(data?.occasion) || 'Celebration';
  const recipient = data?.recipientName?.trim() || 'Someone special';
  const sender = data?.senderName?.trim();
  const headline = data?.headline?.trim() || `For ${recipient}, on your special day`;
  const message =
    data?.message?.trim() ||
    'Write a heartfelt note here. It will unfold gently inside the envelope.';
  const finalReveal =
    data?.finalRevealText?.trim() ||
    `Wishing you the warmest ${occasionLabel.toLowerCase()}, ${recipient}.`;

  // Rich full-screen intensity on opening, birthday greeting, and finale;
  // calm intensity on letter, photos, and gallery so faces and text stay clear.
  const effectIntensity =
    stage === STAGES.SEALED ||
    stage === STAGES.OPENING ||
    stage === STAGES.GREETING ||
    stage === STAGES.REVEAL
      ? 'full'
      : 'calm';

  const preloadUrl = useCallback((url) => {
    if (!url || typeof window === 'undefined') return;
    if (preloadCacheRef.current.has(url)) return;

    const img = new window.Image();
    img.decoding = 'async';
    preloadCacheRef.current.set(url, img);

    const markReady = () => {
      setPreloadedMap((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
    };

    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(markReady).catch(markReady);
      } else {
        markReady();
      }
    };
    img.onerror = () => {
      preloadCacheRef.current.delete(url);
    };
    img.src = url;

    if (img.complete && img.naturalWidth > 0) {
      markReady();
    }
  }, []);

  // Preload first 3 photos during envelope opening / greeting, then keep 2–3 ahead.
  useEffect(() => {
    if (safePhotos.length === 0) return;

    const targets = new Set();
    if (
      stage === STAGES.SEALED ||
      stage === STAGES.OPENING ||
      stage === STAGES.GREETING ||
      stage === STAGES.LETTER
    ) {
      for (let i = 0; i < Math.min(3, safePhotos.length); i += 1) {
        targets.add(safePhotos[i]?.previewUrl);
      }
    } else if (stage === STAGES.PHOTOS) {
      for (
        let i = clampedPhotoIndex;
        i < Math.min(clampedPhotoIndex + 4, safePhotos.length);
        i += 1
      ) {
        targets.add(safePhotos[i]?.previewUrl);
      }
    } else if (stage === STAGES.GALLERY) {
      for (const item of safePhotos) {
        targets.add(item?.previewUrl);
      }
    }

    for (const url of targets) {
      if (url) preloadUrl(url);
    }
  }, [clampedPhotoIndex, preloadUrl, safePhotos, stage]);

  const handleOpen = useCallback(() => {
    if (shouldReduceMotion) {
      setStage(showBirthdayGreetingBeat ? STAGES.GREETING : STAGES.LETTER);
      return;
    }
    setStage(STAGES.OPENING);
  }, [shouldReduceMotion, showBirthdayGreetingBeat]);

  useEffect(() => {
    if (stage !== STAGES.OPENING) return undefined;
    const timer = window.setTimeout(() => {
      setStage(showBirthdayGreetingBeat ? STAGES.GREETING : STAGES.LETTER);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [showBirthdayGreetingBeat, stage]);

  // Brief celebratory "Happy Birthday, [name]" beat before the letter (only for birthdays).
  useEffect(() => {
    if (stage !== STAGES.GREETING) return undefined;
    const timer = window.setTimeout(
      () => {
        setStage(STAGES.LETTER);
      },
      shouldReduceMotion ? 1600 : 2500
    );
    return () => window.clearTimeout(timer);
  }, [shouldReduceMotion, stage]);

  const handleSkip = useCallback(() => {
    setStage(STAGES.LETTER);
  }, []);

  const handleReplay = useCallback(() => {
    setPhotoIndex(0);
    setStage(STAGES.SEALED);
  }, []);

  const goPrevPhoto = useCallback(() => {
    if (clampedPhotoIndex <= 0) {
      setStage(STAGES.LETTER);
      return;
    }
    setPhotoIndex((prev) => Math.max(0, prev - 1));
  }, [clampedPhotoIndex]);

  const goNextPhoto = useCallback(() => {
    if (clampedPhotoIndex >= safePhotos.length - 1) {
      setStage(STAGES.REVEAL);
      return;
    }
    setPhotoIndex((prev) => Math.min(safePhotos.length - 1, prev + 1));
  }, [clampedPhotoIndex, safePhotos.length]);

  const handleSmartPhotoLoadChange = useCallback((loaded) => {
    setCurrentLoaded(loaded);
  }, []);

  // Auto-advance every 5s during photo story ONLY after current photo loads.
  useEffect(() => {
    if (stage !== STAGES.PHOTOS || isPaused || !isCurrentReady) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      goNextPhoto();
    }, AUTO_ADVANCE_MS);

    return () => window.clearTimeout(timer);
  }, [clampedPhotoIndex, goNextPhoto, isCurrentReady, isPaused, stage]);

  // Keyboard arrows on full page
  useEffect(() => {
    if (isEmbedded || stage !== STAGES.PHOTOS) return undefined;

    function onKeyDown(event) {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNextPhoto();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrevPhoto();
      } else if (event.key === ' ') {
        event.preventDefault();
        setIsPaused((prev) => !prev);
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNextPhoto, goPrevPhoto, isEmbedded, stage]);

  function handlePointerDown(event) {
    didSwipeRef.current = false;
    pointerStartRef.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerUp(event) {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    if (!start) return;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
      didSwipeRef.current = true;
      if (dx < 0) {
        goNextPhoto();
      } else {
        goPrevPhoto();
      }
    }
  }

  function handleStageClick(event) {
    if (didSwipeRef.current) {
      didSwipeRef.current = false;
      return;
    }
    if (event.target.closest('button')) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    if (clickX < rect.width * 0.3) {
      goPrevPhoto();
    } else {
      goNextPhoto();
    }
  }

  const transition = shouldReduceMotion
    ? { duration: 0.01 }
    : { duration: 0.42, ease: [0.22, 1, 0.36, 1] };

  const heightClass = isEmbedded
    ? 'h-[580px] overflow-hidden'
    : stage === STAGES.PHOTOS
      ? hasTopBar
        ? 'h-[calc(100dvh-41px)] overflow-hidden'
        : 'h-dvh overflow-hidden'
      : hasTopBar
        ? 'min-h-[calc(100dvh-41px)] overflow-x-clip'
        : 'min-h-dvh overflow-x-clip';

  return (
    <div
      className={`relative flex flex-col justify-between ${heightClass}`}
      style={{
        ...themeVars,
        backgroundColor: 'var(--theme-bg, #120f0d)',
        backgroundImage:
          'var(--theme-bg-secondary, linear-gradient(180deg, #17120f 0%, #100d0b 100%))',
        color: 'var(--theme-text, #f6efe4)',
        fontFamily: 'var(--theme-font-body)',
      }}
    >
      {/* Theme background effect layer (strictly behind content, pauses when tab hidden) */}
      <BackgroundEffects
        effect={experience.backgroundEffect}
        intensity={effectIntensity}
        motifSet={theme?.decorations?.motifSet || 'none'}
      />

      {/* Compact top bar */}
      <div className="relative z-10 flex shrink-0 items-center justify-between px-4 pt-3.5 text-[11px]">
        <span
          className="uppercase tracking-[0.2em]"
          style={{ color: 'var(--theme-muted, #b8a898)' }}
        >
          {occasionLabel}
        </span>

        <div className="flex items-center gap-2">
          {/* Hidden completely when there is no audio track */}
          <ThemeAudioToggle audioTrack={experience.audioTrack} />

          {stage === STAGES.SEALED ||
          stage === STAGES.OPENING ||
          stage === STAGES.GREETING ? (
            <button
              type="button"
              onClick={handleSkip}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px]"
              style={{
                borderColor: 'var(--theme-border, #3b2e25)',
                color: 'var(--theme-muted, #b8a898)',
              }}
            >
              <SkipForward className="h-3 w-3" aria-hidden="true" />
              Skip
            </button>
          ) : (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px]"
              style={{
                borderColor: 'var(--theme-border, #3b2e25)',
                color: 'var(--theme-muted, #b8a898)',
              }}
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Replay
            </button>
          )}
        </div>
      </div>

      {/* Main stage area */}
      <div
        className={`relative z-10 mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col ${
          stage === STAGES.PHOTOS
            ? isEmbedded
              ? 'px-3.5 py-2.5'
              : 'px-4 py-3'
            : stage === STAGES.GALLERY
              ? 'overflow-y-auto px-4 py-4'
              : isEmbedded
                ? 'justify-center overflow-y-auto px-4 py-5'
                : 'justify-center px-5 py-8'
        }`}
      >
        <AnimatePresence mode="wait">
          {/* STAGE 1: SEALED ENVELOPE */}
          {stage === STAGES.SEALED ? (
            <motion.div
              key="sealed"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={transition}
              className="flex flex-col items-center text-center"
            >
              <p
                className="text-xs uppercase tracking-[0.22em]"
                style={{ color: 'var(--theme-accent, #d9a45f)' }}
              >
                {experience.opening === 'petal-envelope'
                  ? 'Sealed with roses for you'
                  : 'A note waiting for you'}
              </p>
              <h2
                className={`mt-2 font-semibold leading-tight ${
                  isEmbedded ? 'text-3xl' : 'text-5xl'
                }`}
                style={{ fontFamily: 'var(--theme-font-display)' }}
              >
                For {recipient}
              </h2>

              <button
                type="button"
                onClick={handleOpen}
                aria-label="Open envelope"
                className="group relative mt-8 w-full max-w-[300px] rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-5 rounded-full opacity-60 blur-2xl"
                  style={{
                    backgroundColor: 'var(--theme-glow, rgba(217,164,95,0.28))',
                  }}
                />

                <div
                  className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border shadow-2xl transition-transform duration-300 group-hover:scale-[1.02] group-active:scale-[0.99]"
                  style={{
                    backgroundColor: 'var(--theme-surface, #1c1613)',
                    borderColor: 'var(--theme-border, #3b2e25)',
                  }}
                >
                  <svg
                    viewBox="0 0 320 200"
                    className="absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <path
                      d="M0 0 L160 112 L320 0 Z"
                      fill="var(--theme-surface-elevated, #261d18)"
                      stroke="var(--theme-border, #3b2e25)"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M0 200 L125 100 M320 200 L195 100"
                      stroke="var(--theme-border, #3b2e25)"
                      strokeWidth="1"
                      opacity="0.6"
                    />
                  </svg>

                  {/* Sculpted wax seal */}
                  <div
                    className="absolute left-1/2 top-[56%] flex h-13 w-13 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border shadow-lg transition-transform duration-300 group-hover:scale-105"
                    style={{
                      backgroundColor: 'var(--theme-seal, #8d2f2b)',
                      borderColor: 'rgba(255,255,255,0.24)',
                      color: '#fbf2ee',
                    }}
                  >
                    <span
                      className="text-xl leading-none"
                      style={{ fontFamily: 'var(--theme-font-display)' }}
                    >
                      {recipient.slice(0, 1).toUpperCase()}
                    </span>
                  </div>
                </div>

                <span
                  className="mt-5 inline-flex items-center justify-center rounded-full border px-5 py-2 text-xs font-medium tracking-wide"
                  style={{
                    borderColor: 'var(--theme-accent, #d9a45f)',
                    color: 'var(--theme-accent, #d9a45f)',
                  }}
                >
                  Tap the seal to open
                </span>
              </button>
            </motion.div>
          ) : null}

          {/* STAGE 2: OPENING ANIMATION */}
          {stage === STAGES.OPENING ? (
            <motion.div
              key="opening"
              initial={{ opacity: 0.9, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center py-8 text-center"
            >
              <div
                className="relative h-44 w-full max-w-[300px] rounded-xl border"
                style={{
                  backgroundColor: 'var(--theme-surface, #1c1613)',
                  borderColor: 'var(--theme-border, #3b2e25)',
                }}
              >
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={{ rotateX: -165 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'top center',
                    backgroundColor: 'var(--theme-surface-elevated, #261d18)',
                    borderBottom: '1px solid var(--theme-border, #3b2e25)',
                    clipPath: 'polygon(0 0, 100% 0, 50% 62%)',
                  }}
                  className="absolute inset-x-0 top-0 h-full rounded-t-xl"
                />

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: -28, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-5 bottom-4 top-6 flex flex-col items-center justify-center rounded-lg border px-4 shadow-xl"
                  style={{
                    backgroundColor: 'var(--theme-surface-elevated, #261d18)',
                    borderColor: 'var(--theme-accent, #d9a45f)',
                  }}
                >
                  <p
                    className="text-lg font-semibold"
                    style={{
                      fontFamily: 'var(--theme-font-display)',
                      color: 'var(--theme-text, #f6efe4)',
                    }}
                  >
                    {showBirthdayGreetingBeat ? `Happy Birthday, ${recipient}` : headline}
                  </p>
                </motion.div>
              </div>
              <p
                className="mt-8 text-xs tracking-wide"
                style={{ color: 'var(--theme-muted, #b8a898)' }}
              >
                Unfolding your letter…
              </p>
            </motion.div>
          ) : null}

          {/* STAGE 2B: BIRTHDAY GREETING BEAT (Rose Romance + Birthday ONLY) */}
          {stage === STAGES.GREETING ? (
            <motion.div
              key="greeting"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
              transition={transition}
              className="flex flex-col items-center px-2 text-center"
            >
              <p
                className="text-xs uppercase tracking-[0.26em]"
                style={{ color: 'var(--theme-accent, #e898a8)' }}
              >
                Celebrating you
              </p>
              <h1
                className={`mt-3 font-semibold leading-[1.06] ${
                  isEmbedded ? 'text-4xl' : 'text-5xl sm:text-6xl'
                }`}
                style={{ fontFamily: 'var(--theme-font-display)' }}
              >
                Happy Birthday, {recipient}
              </h1>
              <button
                type="button"
                onClick={() => setStage(STAGES.LETTER)}
                className="mt-8 inline-flex items-center gap-1.5 rounded-full border px-5 py-2 text-xs font-medium"
                style={{
                  borderColor: 'var(--theme-accent, #e898a8)',
                  color: 'var(--theme-accent, #e898a8)',
                }}
              >
                Read letter
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </motion.div>
          ) : null}

          {/* STAGE 3: CALM UNFOLDED LETTER */}
          {stage === STAGES.LETTER ? (
            <motion.article
              key="letter"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={transition}
              className="w-full"
            >
              <div
                className="rounded-2xl border p-5 shadow-xl sm:p-6"
                style={{
                  backgroundColor: 'var(--theme-surface, #1c1613)',
                  borderColor: 'var(--theme-border, #3b2e25)',
                }}
              >
                <p
                  className="text-[11px] uppercase tracking-[0.2em]"
                  style={{ color: 'var(--theme-accent, #d9a45f)' }}
                >
                  For {recipient}
                </p>
                <h2
                  className={`mt-2 font-semibold leading-tight ${
                    isEmbedded ? 'text-2xl' : 'text-3xl'
                  }`}
                  style={{ fontFamily: 'var(--theme-font-display)' }}
                >
                  {headline}
                </h2>

                <div
                  className="my-3.5 h-px w-12"
                  style={{ backgroundColor: 'var(--theme-accent, #d9a45f)', opacity: 0.6 }}
                  aria-hidden="true"
                />

                <p className="whitespace-pre-line text-sm leading-7 opacity-95">{message}</p>

                {sender ? (
                  <p
                    className="mt-5 text-2xl"
                    style={{
                      fontFamily: 'var(--theme-font-script)',
                      color: 'var(--theme-accent, #d9a45f)',
                    }}
                  >
                    — {sender}
                  </p>
                ) : null}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStage(STAGES.REVEAL)}
                  className="text-xs underline-offset-4 hover:underline"
                  style={{ color: 'var(--theme-muted, #b8a898)' }}
                >
                  Skip to end
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (hasPhotos) {
                      setPhotoIndex(0);
                      setCurrentLoaded(Boolean(preloadedMap[safePhotos[0]?.previewUrl]));
                      setStage(STAGES.PHOTOS);
                    } else {
                      setStage(STAGES.REVEAL);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--theme-accent, #d9a45f)',
                    color: 'var(--theme-accent-contrast, #14100d)',
                  }}
                >
                  {hasPhotos ? `See photos (${safePhotos.length})` : 'Final reveal'}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.article>
          ) : null}

          {/* STAGE 4: CALM PHOTO STORY — fixed single-screen frame, swipe/tap, auto-advance */}
          {stage === STAGES.PHOTOS && currentPhoto ? (
            <motion.div
              key="photos"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
              transition={transition}
              className="flex h-full min-h-0 w-full flex-col gap-2.5"
            >
              {/* Slim progress bar: continuous fill + counter when > 8 photos so nothing crowds at 360px */}
              {safePhotos.length > 8 ? (
                <div className="shrink-0 space-y-1.5">
                  <div
                    className="h-1.5 w-full overflow-hidden rounded-full"
                    style={{ backgroundColor: 'var(--theme-border, #3b2e25)' }}
                    aria-hidden="true"
                  >
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${((clampedPhotoIndex + 1) / safePhotos.length) * 100}%`,
                        backgroundColor: 'var(--theme-accent, #d9a45f)',
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="flex shrink-0 gap-1" aria-hidden="true">
                  {safePhotos.map((p, idx) => {
                    const isPast = idx < clampedPhotoIndex;
                    const isActive = idx === clampedPhotoIndex;
                    return (
                      <div
                        key={p.id || idx}
                        className="h-1 flex-1 overflow-hidden rounded-full"
                        style={{ backgroundColor: 'var(--theme-border, #3b2e25)' }}
                      >
                        {isPast ? (
                          <div
                            className="h-full w-full"
                            style={{ backgroundColor: 'var(--theme-accent, #d9a45f)' }}
                          />
                        ) : isActive && isCurrentReady && !isPaused && !shouldReduceMotion ? (
                          <motion.div
                            key={`bar-${clampedPhotoIndex}-${isPaused}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: 'linear' }}
                            style={{
                              transformOrigin: 'left center',
                              backgroundColor: 'var(--theme-accent, #d9a45f)',
                            }}
                            className="h-full w-full"
                          />
                        ) : isActive ? (
                          <div
                            className="h-full w-full opacity-60"
                            style={{ backgroundColor: 'var(--theme-accent, #d9a45f)' }}
                          />
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="flex shrink-0 items-center justify-between text-[11px]">
                <span
                  className="tabular-nums font-medium"
                  style={{ color: 'var(--theme-muted, #b8a898)' }}
                >
                  {clampedPhotoIndex + 1} / {safePhotos.length}
                </span>
                <button
                  type="button"
                  onClick={() => setStage(STAGES.REVEAL)}
                  className="hover:underline"
                  style={{ color: 'var(--theme-muted, #b8a898)' }}
                >
                  Skip photos
                </button>
              </div>

              <div
                role="region"
                aria-label="Photo story viewer. Swipe or tap sides to move between photos."
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onClick={handleStageClick}
                className="flex min-h-0 flex-1 cursor-pointer touch-pan-y flex-col overflow-hidden rounded-2xl border p-2 shadow-xl"
                style={{
                  backgroundColor: 'var(--theme-surface, #1c1613)',
                  borderColor: 'var(--theme-border, #3b2e25)',
                }}
              >
                <motion.div
                  key={`photo-frame-${currentPhoto.id || clampedPhotoIndex}`}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : isSilkTransition
                        ? { opacity: 0.2, scale: 0.985 }
                        : { opacity: 0.3 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  transition={shouldReduceMotion ? { duration: 0.01 } : { duration: 0.4 }}
                  className="relative min-h-0 flex-1 overflow-hidden rounded-xl"
                  style={{ backgroundColor: 'var(--theme-bg, #120f0d)' }}
                >
                  <SmartPhoto
                    key={currentPhoto.id || currentPhotoUrl}
                    src={currentPhotoUrl}
                    alt={currentPhoto.caption || `Memory photo ${clampedPhotoIndex + 1}`}
                    className="h-full w-full"
                    preloaded={isCurrentPreloaded}
                    onLoadChange={handleSmartPhotoLoadChange}
                  />
                </motion.div>

                <div className="flex h-12 shrink-0 flex-col items-center justify-center px-2 pt-1.5 text-center">
                  {currentPhoto.milestoneDate ? (
                    <span
                      className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                      style={{ color: 'var(--theme-accent, #d9a45f)' }}
                    >
                      {currentPhoto.milestoneDate}
                    </span>
                  ) : null}
                  {currentPhoto.caption ? (
                    <p className="line-clamp-2 text-xs leading-snug opacity-90">
                      {currentPhoto.caption}
                    </p>
                  ) : !currentPhoto.milestoneDate ? (
                    <span
                      className="text-[10px]"
                      style={{ color: 'var(--theme-muted, #b8a898)' }}
                    >
                      Swipe or tap sides to move
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 pb-1">
                <button
                  type="button"
                  onClick={goPrevPhoto}
                  className="inline-flex items-center gap-1 rounded-full border px-3.5 py-2 text-xs font-medium"
                  style={{
                    borderColor: 'var(--theme-border, #3b2e25)',
                    color: 'var(--theme-text, #f6efe4)',
                  }}
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  {clampedPhotoIndex === 0 ? 'Letter' : 'Prev'}
                </button>

                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                  className="inline-flex items-center gap-1 rounded-full border px-3.5 py-2 text-xs font-medium"
                  style={{
                    borderColor: 'var(--theme-border, #3b2e25)',
                    backgroundColor: 'var(--theme-surface, #1c1613)',
                    color: 'var(--theme-muted, #b8a898)',
                  }}
                >
                  {isPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Play
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      Pause
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={goNextPhoto}
                  className="inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--theme-accent, #d9a45f)',
                    color: 'var(--theme-accent-contrast, #14100d)',
                  }}
                >
                  {clampedPhotoIndex >= safePhotos.length - 1 ? 'Reveal' : 'Next'}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          ) : null}

          {/* STAGE 5: RICH FINALE (Rose Bloom + Birthday Candle OR Classic Candle Note) */}
          {stage === STAGES.REVEAL ? (
            <motion.div
              key="reveal"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={transition}
              className="w-full"
            >
              {experience.finale === 'rose-bloom' ? (
                <RoseBloomFinale
                  isBirthday={isBirthday}
                  recipient={recipient}
                  sender={sender}
                  finalReveal={finalReveal}
                  hasPhotos={hasPhotos}
                  isEmbedded={isEmbedded}
                  onViewAllPhotos={() => setStage(STAGES.GALLERY)}
                  onReplay={handleReplay}
                />
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div
                    className="relative w-full rounded-2xl border px-6 py-8 shadow-2xl"
                    style={{
                      backgroundColor: 'var(--theme-surface, #1c1613)',
                      borderColor: 'var(--theme-accent, #d9a45f)',
                    }}
                  >
                    <div
                      className="mx-auto flex h-11 w-11 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: 'var(--theme-accent-soft, #4c351e)',
                        color: 'var(--theme-accent, #d9a45f)',
                      }}
                    >
                      <Sparkles className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <p
                      className="mt-4 text-[11px] uppercase tracking-[0.2em]"
                      style={{ color: 'var(--theme-accent, #d9a45f)' }}
                    >
                      One last thing
                    </p>

                    <p
                      className="mt-3 whitespace-pre-line text-2xl font-semibold leading-snug"
                      style={{ fontFamily: 'var(--theme-font-display)' }}
                    >
                      {finalReveal}
                    </p>

                    {sender ? (
                      <p
                        className="mt-5 text-2xl"
                        style={{
                          fontFamily: 'var(--theme-font-script)',
                          color: 'var(--theme-accent, #d9a45f)',
                        }}
                      >
                        Always, {sender}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                    {hasPhotos ? (
                      <button
                        type="button"
                        onClick={() => setStage(STAGES.GALLERY)}
                        className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium"
                        style={{
                          borderColor: 'var(--theme-accent, #d9a45f)',
                          color: 'var(--theme-accent, #d9a45f)',
                        }}
                      >
                        <Images className="h-3.5 w-3.5" aria-hidden="true" />
                        View all photos
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={handleReplay}
                      className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium"
                      style={{
                        borderColor: 'var(--theme-border, #3b2e25)',
                        color: 'var(--theme-text, #f6efe4)',
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Replay opening
                    </button>

                    {!isEmbedded ? (
                      <Link
                        href="/create"
                        className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                        style={{
                          backgroundColor: 'var(--theme-accent, #d9a45f)',
                          color: 'var(--theme-accent-contrast, #14100d)',
                        }}
                      >
                        Make one for someone
                      </Link>
                    ) : null}
                  </div>
                </div>
              )}
            </motion.div>
          ) : null}

          {/* STAGE 6: ALL PHOTOS GALLERY */}
          {stage === STAGES.GALLERY ? (
            <motion.div
              key="gallery"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={transition}
              className="w-full space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2
                  className="text-2xl font-semibold"
                  style={{ fontFamily: 'var(--theme-font-display)' }}
                >
                  All memories ({safePhotos.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setStage(STAGES.REVEAL)}
                  className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs"
                  style={{
                    borderColor: 'var(--theme-border, #3b2e25)',
                    color: 'var(--theme-text, #f6efe4)',
                  }}
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Back
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {safePhotos.map((photo, idx) => (
                  <button
                    key={photo.id || idx}
                    type="button"
                    onClick={() => {
                      setPhotoIndex(idx);
                      setCurrentLoaded(Boolean(preloadedMap[photo.previewUrl]));
                      setStage(STAGES.PHOTOS);
                    }}
                    className="overflow-hidden rounded-xl border p-1.5 text-left transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--theme-surface, #1c1613)',
                      borderColor: 'var(--theme-border, #3b2e25)',
                    }}
                  >
                    <SmartPhoto
                      src={photo.previewUrl}
                      alt={photo.caption || `Memory photo ${idx + 1}`}
                      className="aspect-[4/5] w-full rounded-lg"
                      placeholderStyle={{ backgroundColor: 'var(--theme-bg, #120f0d)' }}
                      preloaded={Boolean(preloadedMap[photo.previewUrl])}
                      eager={idx < 4}
                    />
                    {photo.caption ? (
                      <p className="mt-1.5 line-clamp-1 px-0.5 text-[11px] opacity-85">
                        {photo.caption}
                      </p>
                    ) : null}
                  </button>
                ))}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Subtle footer */}
      <div
        className={`relative z-10 flex shrink-0 items-center justify-center gap-3 px-4 text-center text-[10px] ${
          stage === STAGES.PHOTOS ? 'pb-2' : 'pb-4'
        }`}
        style={{ color: 'var(--theme-muted, #b8a898)', opacity: 0.78 }}
      >
        <span>Made privately with Momently</span>
        {footerAction}
      </div>
    </div>
  );
}
