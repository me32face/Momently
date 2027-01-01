'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const DEFAULT_VP = { vw: 390, vh: 844, isSideBySide: false };
const HerNightEmbeddedContext = createContext(null);

export function HerNightEmbeddedProvider({ value, children }) {
  return (
    <HerNightEmbeddedContext.Provider value={value}>
      {children}
    </HerNightEmbeddedContext.Provider>
  );
}

/**
 * Tracks viewport dimensions (including mobile browser chrome / orientation changes)
 * so Polaroid frames and split layouts recalculate cleanly on rotation and resize.
 * When rendered inside PhonePreview (embedded), uses fixed phone frame bounds.
 */
export function useViewportSize() {
  const embeddedBounds = useContext(HerNightEmbeddedContext);
  const [vp, setVp] = useState(DEFAULT_VP);

  useEffect(() => {
    if (embeddedBounds) return undefined;

    function measure() {
      const vw = window.visualViewport?.width || window.innerWidth || 390;
      const vh = window.visualViewport?.height || window.innerHeight || 844;
      const isSideBySide = vh < 560 || (vw > vh && vh < 680);
      setVp({ vw, vh, isSideBySide });
    }

    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    window.visualViewport?.addEventListener('resize', measure);

    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
      window.visualViewport?.removeEventListener('resize', measure);
    };
  }, [embeddedBounds]);

  return embeddedBounds || vp;
}

/**
 * Calculates an uncropped Polaroid card size strictly from available dvh / vw.
 * - Stacked portrait/desktop: ~70-80% of phone width, up to 45% of screen height, max 420px wide.
 * - Side-by-side short/landscape: shrinks photo first so text keeps comfortable room.
 */
export function computePolaroidDimensions({
  photo,
  vw,
  vh,
  isSideBySide = false,
  compact = false,
  hasCaption = true,
}) {
  const ratio =
    photo?.width && photo?.height && photo.height > 0 ? photo.width / photo.height : 4 / 3;
  const padX = 16; // p-2 left + right
  const chromeY = hasCaption ? (isSideBySide ? 48 : 56) : 24; // top pad + caption band

  let maxCardW;
  let maxCardH;

  if (isSideBySide) {
    // Leave generous horizontal room for text; shrink the photo before the text.
    maxCardW = Math.min(420, Math.max(144, vw * 0.4));
    maxCardH = Math.min(420, Math.max(140, vh - 108));
  } else {
    const phoneTargetW = vw <= 520 ? vw * 0.78 : Math.min(420, vw * 0.65);
    maxCardW = Math.min(420, vw - 36, phoneTargetW);
    maxCardH = compact ? Math.min(vh * 0.34, 240) : Math.min(vh * 0.45, 440);
  }

  const maxImgW = Math.max(96, maxCardW - padX);
  const maxImgH = Math.max(84, maxCardH - chromeY);

  let imgW = maxImgW;
  let imgH = imgW / ratio;
  if (imgH > maxImgH) {
    imgH = maxImgH;
    imgW = imgH * ratio;
  }

  return {
    cardW: Math.round(imgW + padX),
    imgW: Math.round(imgW),
    imgH: Math.round(imgH),
  };
}

const DRIFT_IN_MS = 950;
const HOLD_OPAQUE_MS = 4400; // Always stays fully opaque for at least 4 seconds.
const DRIFT_OUT_MS = 900;

/**
 * Single large Polaroid with caption that drifts in slowly, stays fully opaque
 * for at least 4 seconds, then drifts out. When a scene has 2 photos, they play
 * one after the other — never two small thumbnails side by side.
 */
export function FeaturedPolaroid({
  photos = [],
  paused = false,
  dim = false,
  isVisible = true,
  compact = false,
  holdLast = false,
  onOpenPhoto,
}) {
  const shouldReduceMotion = useReducedMotion();
  const vp = useViewportSize();

  const [photoIdx, setPhotoIdx] = useState(0);
  const [phase, setPhase] = useState('in'); // 'in' | 'hold' | 'out'

  const count = photos.length;
  const safeIdx = count > 0 ? Math.min(photoIdx, count - 1) : 0;
  const activePhoto = count > 0 ? photos[safeIdx] : null;
  const isLast = safeIdx >= count - 1;

  useEffect(() => {
    if (!activePhoto || paused || !isVisible) return undefined;

    if (phase === 'in') {
      const delay = shouldReduceMotion ? 350 : DRIFT_IN_MS;
      const t = window.setTimeout(() => setPhase('hold'), delay);
      return () => window.clearTimeout(t);
    }

    if (phase === 'hold') {
      // On interactive/long-reading scenes, rest cleanly on the final photo at full opacity.
      if (isLast && holdLast) return undefined;
      const t = window.setTimeout(() => setPhase('out'), HOLD_OPAQUE_MS);
      return () => window.clearTimeout(t);
    }

    // phase === 'out'
    const delay = shouldReduceMotion ? 350 : DRIFT_OUT_MS;
    const t = window.setTimeout(() => {
      if (!isLast) {
        setPhotoIdx((prev) => prev + 1);
        setPhase('in');
      }
    }, delay);
    return () => window.clearTimeout(t);
  }, [activePhoto, phase, paused, isVisible, isLast, holdLast, shouldReduceMotion]);

  if (!activePhoto) return null;

  const hasCaption = Boolean(activePhoto.caption);
  const dims = computePolaroidDimensions({
    photo: activePhoto,
    vw: vp.vw,
    vh: vp.vh,
    isSideBySide: vp.isSideBySide,
    compact,
    hasCaption,
  });

  const tilt = safeIdx % 2 === 0 ? -1.6 : 1.6;
  const targetOpacity = dim ? 0 : phase === 'out' ? 0 : 1;
  const targetY = shouldReduceMotion ? 0 : phase === 'out' ? -16 : 0;
  const targetRotate = shouldReduceMotion ? 0 : phase === 'out' ? tilt * 1.15 : tilt;

  return (
    <div className="relative z-20 flex shrink-0 flex-col items-center">
      <AnimatePresence mode="wait">
        <motion.button
          key={activePhoto.id || safeIdx}
          type="button"
          onClick={() => onOpenPhoto?.(activePhoto)}
          aria-label={
            activePhoto.caption
              ? `Open full photo: ${activePhoto.caption}`
              : 'Open photo full screen'
          }
          initial={
            shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 22, rotate: tilt * 1.35, scale: 0.97 }
          }
          animate={{
            opacity: targetOpacity,
            y: targetY,
            rotate: targetRotate,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: shouldReduceMotion ? 0 : -14,
            transition: { duration: shouldReduceMotion ? 0.3 : 0.45 },
          }}
          transition={{
            duration: shouldReduceMotion
              ? 0.4
              : phase === 'out'
                ? DRIFT_OUT_MS / 1000
                : phase === 'in'
                  ? DRIFT_IN_MS / 1000
                  : 0.45,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ width: `${dims.cardW}px` }}
          className="group max-w-full rounded-[3px] border border-[#fbf6f1]/80 bg-[#fbf6f1] p-2 pb-2.5 text-left shadow-[0_22px_50px_rgba(8,3,16,0.58)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9c98c]"
        >
          <div
            className="w-full overflow-hidden rounded-[1px] bg-[#2a173d]"
            style={{ width: `${dims.imgW}px`, height: `${dims.imgH}px` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePhoto.url || activePhoto.previewUrl}
              alt={activePhoto.caption || 'Memory photo'}
              loading="eager"
              decoding="async"
              className="block h-full w-full object-contain"
            />
          </div>

          {hasCaption ? (
            <div className="mt-1.5 flex items-start justify-between gap-2 px-0.5">
              <p className="line-clamp-2 flex-1 break-words text-center font-script text-[16px] leading-snug text-[#3d1d5c] sm:text-[17px]">
                {activePhoto.caption}
              </p>
              {count > 1 ? (
                <span className="shrink-0 pt-0.5 text-[10px] font-medium tracking-[0.08em] text-[#7a3b5e]/80">
                  {safeIdx + 1}/{count}
                </span>
              ) : null}
            </div>
          ) : count > 1 ? (
            <p className="mt-1 text-center text-[10px] font-medium tracking-[0.08em] text-[#7a3b5e]/80">
              {safeIdx + 1} / {count}
            </p>
          ) : null}
        </motion.button>
      </AnimatePresence>
    </div>
  );
}

/**
 * Shared layout wrapper for Her Night scenes:
 * - No photos: keeps calm centered composition.
 * - Portrait / tall screens: text in the upper part, large Polaroid strictly below (zero overlap).
 * - Short or landscape screens: text and Polaroid side by side (photo shrinks before text).
 */
export function SceneSplitStage({
  ariaLabel,
  photos = [],
  paused = false,
  dim = false,
  isVisible = true,
  compact = false,
  holdLast = false,
  onOpenPhoto,
  onClick,
  className = '',
  children,
}) {
  const { isSideBySide } = useViewportSize();
  const hasPhotos = photos && photos.length > 0;

  const heightClass = useContext(HerNightEmbeddedContext) ? 'h-full' : 'h-dvh';

  if (!hasPhotos) {
    return (
      <section
        aria-label={ariaLabel}
        onClick={onClick}
        className={`relative flex ${heightClass} flex-col items-center justify-center overflow-hidden px-6 py-14 text-center text-[#fbf6f1] ${className}`}
      >
        {children}
      </section>
    );
  }

  return (
    <section
      aria-label={ariaLabel}
      onClick={onClick}
      className={`relative flex ${heightClass} w-full overflow-hidden px-5 pt-14 pb-11 text-center text-[#fbf6f1] sm:px-8 ${
        isSideBySide
          ? 'flex-row items-center justify-center gap-5 sm:gap-8'
          : 'flex-col items-center justify-center gap-4 sm:gap-6'
      } ${className}`}
    >
      <div
        className={`flex min-h-0 min-w-0 flex-col items-center justify-center overflow-y-auto overscroll-contain ${
          isSideBySide
            ? 'max-h-full flex-1 py-1'
            : 'w-full shrink py-1'
        }`}
      >
        {children}
      </div>

      <FeaturedPolaroid
        photos={photos}
        paused={paused}
        dim={dim}
        isVisible={isVisible}
        compact={compact}
        holdLast={holdLast}
        onOpenPhoto={onOpenPhoto}
      />
    </section>
  );
}
