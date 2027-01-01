'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Images, RotateCcw } from 'lucide-react';
import {
  computePolaroidDimensions,
  SceneSplitStage,
  useViewportSize,
} from '@/components/templates/her-night/ScenePhotoLayout';

function getPhotoAspect(photo) {
  return photo?.width && photo?.height && photo.height > 0 ? photo.width / photo.height : 4 / 3;
}

/**
 * Scene 5 — The day I knew:
 * Single large uncropped Polaroid develops smoothly from pale blank paper to clear,
 * responsive to screen size and rotation (side by side on short/landscape screens).
 */
export function Scene5FirstPhoto({ photo, embedded = false, onOpenPhoto }) {
  const shouldReduceMotion = useReducedMotion();
  const vp = useViewportSize();
  if (!photo) return null;

  const dims = computePolaroidDimensions({
    photo,
    vw: vp.vw,
    vh: vp.vh,
    isSideBySide: vp.isSideBySide,
    hasCaption: false,
  });

  return (
    <section
      aria-label="The day I knew"
      className={`relative flex ${embedded ? 'h-full' : 'h-dvh'} w-full overflow-hidden px-5 pt-14 pb-11 text-center text-[#fbf6f1] sm:px-8 ${
        vp.isSideBySide
          ? 'flex-row-reverse items-center justify-center gap-6 sm:gap-10'
          : 'flex-col items-center justify-center gap-4'
      }`}
    >
      <div className={vp.isSideBySide ? 'flex min-w-0 flex-1 flex-col items-center' : 'flex flex-col items-center'}>
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#e9c98c]/85">
          The day I knew
        </p>

        {photo.caption ? (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: shouldReduceMotion ? 0.2 : 1.5, duration: 0.9 }}
            className="mt-2.5 max-w-xs break-words font-display text-xl italic leading-snug text-[#fbf6f1]/92 sm:text-2xl"
          >
            {photo.caption}
          </motion.p>
        ) : null}
      </div>

      <motion.button
        type="button"
        onClick={() => onOpenPhoto?.(photo)}
        aria-label={photo.caption ? `View photo: ${photo.caption}` : 'View photo larger'}
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18, rotate: -2.2 }}
        animate={{ opacity: 1, y: 0, rotate: -1.4 }}
        transition={{ duration: shouldReduceMotion ? 0.5 : 1.0, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: `${dims.cardW}px` }}
        className="group max-w-full shrink-0 rounded-[3px] border border-[#fbf6f1]/80 bg-[#fbf6f1] p-2 pb-3.5 shadow-[0_24px_60px_rgba(8,3,16,0.62)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9c98c]"
      >
        <div
          className="relative overflow-hidden rounded-[1px] bg-[#ede4dc]"
          style={{ width: `${dims.imgW}px`, height: `${dims.imgH}px` }}
        >
          <motion.img
            src={photo.url || photo.previewUrl}
            alt={photo.caption || 'The day I knew'}
            loading="eager"
            decoding="async"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0.08, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: shouldReduceMotion ? 0.1 : 0.45,
              duration: shouldReduceMotion ? 0.5 : 2.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="block h-full w-full object-contain"
          />
          {!shouldReduceMotion ? (
            <motion.span
              aria-hidden="true"
              initial={{ opacity: 0.88 }}
              animate={{ opacity: 0 }}
              transition={{ delay: 0.35, duration: 2.2, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 bg-[#f5ede6]"
            />
          ) : null}
        </div>
      </motion.button>
    </section>
  );
}

const STACK_TILTS = [-2.6, 2.2, -1.8, 2.0, -2.2, 1.4];

/**
 * Scene 6 — Our moments:
 * Up to 6 uncropped Polaroids drop in one by one with captions, gather into
 * a gentle tilted stack, and continue automatically (or via Continue).
 */
export function Scene6Moments({ photos = [], totalCount = 0, paused = false, isVisible = true, embedded = false, onOpenPhoto, onDone }) {
  const shouldReduceMotion = useReducedMotion();
  const vp = useViewportSize();
  const shown = photos.slice(0, 6);
  const [revealedCount, setRevealedCount] = useState(shouldReduceMotion ? shown.length : 1);

  const stacked = revealedCount >= shown.length;

  useEffect(() => {
    if (shouldReduceMotion || paused || !isVisible || revealedCount >= shown.length) return undefined;
    const t = window.setTimeout(() => {
      setRevealedCount((prev) => Math.min(shown.length, prev + 1));
    }, 1700);
    return () => window.clearTimeout(t);
  }, [revealedCount, shown.length, shouldReduceMotion, paused, isVisible]);

  // Once the stack gathers, move on gently so nobody gets stuck (Continue is also shown).
  useEffect(() => {
    if (!stacked || !onDone || paused || !isVisible) return undefined;
    const t = window.setTimeout(() => onDone(), 4200);
    return () => window.clearTimeout(t);
  }, [stacked, onDone, paused, isVisible]);

  if (shown.length === 0) return null;

  const activePhoto = shown[Math.max(0, Math.min(shown.length - 1, revealedCount - 1))];
  const stageH = vp.isSideBySide
    ? Math.max(190, vp.vh - 110)
    : Math.min(Math.round(vp.vh * 0.45), 390);
  const stageW = vp.isSideBySide
    ? Math.min(420, Math.max(190, Math.round(vp.vw * 0.42)))
    : Math.min(420, Math.round(vp.vw * 0.82));

  return (
    <section
      aria-label="Our moments"
      className={`relative flex ${embedded ? 'h-full' : 'h-dvh'} w-full overflow-hidden px-5 pt-14 pb-11 text-center text-[#fbf6f1] sm:px-8 ${
        vp.isSideBySide
          ? 'flex-row items-center justify-center gap-6 sm:gap-10'
          : 'flex-col items-center justify-center gap-3'
      }`}
    >
      <div className={vp.isSideBySide ? 'flex min-w-0 flex-1 flex-col items-center' : 'flex flex-col items-center'}>
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#e9c98c]/85">
          Our moments
        </p>
        <p className="mt-1 text-xs text-[#fbf6f1]/60" aria-live="polite">
          {Math.min(revealedCount, shown.length)} / {shown.length}
        </p>

        {stacked && activePhoto?.caption ? (
          <p className="mt-3 max-w-xs break-words font-display text-lg italic text-[#fbf6f1]/88 sm:text-xl">
            {totalCount > shown.length
              ? 'A few favourite moments, tucked together.'
              : activePhoto.caption}
          </p>
        ) : null}

        {stacked && onDone ? (
          <button
            type="button"
            onClick={onDone}
            className="mt-3.5 inline-flex min-h-[40px] items-center rounded-full border border-[#e9c98c]/55 bg-[#160a26]/60 px-6 py-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#e9c98c] backdrop-blur-xs hover:bg-[#3d1d5c]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c]"
          >
            Continue
          </button>
        ) : null}
      </div>

      {/* Responsive Polaroid stack */}
      <div
        className="relative flex shrink-0 items-center justify-center"
        style={{ width: `${stageW}px`, height: `${stageH}px` }}
      >
        {shown.slice(0, revealedCount).map((photo, idx) => {
          const isTop = idx === revealedCount - 1;
          const dims = computePolaroidDimensions({
            photo,
            vw: vp.vw,
            vh: vp.vh,
            isSideBySide: vp.isSideBySide,
            hasCaption: true,
          });
          const baseTilt = STACK_TILTS[idx % STACK_TILTS.length];
          const stackOffsetX = stacked ? (idx - (shown.length - 1) / 2) * 3 : 0;
          const stackOffsetY = stacked ? (shown.length - 1 - idx) * 2.5 : 0;

          return (
            <motion.button
              key={photo.id || idx}
              type="button"
              onClick={() => onOpenPhoto?.(photo)}
              aria-label={photo.caption ? `View photo: ${photo.caption}` : 'View photo'}
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -70, rotate: baseTilt * 1.6, scale: 1.04 }
              }
              animate={{
                opacity: stacked || isTop ? 1 : 0.72,
                x: stackOffsetX,
                y: stackOffsetY,
                rotate: stacked ? baseTilt * 0.75 : baseTilt,
                scale: isTop ? 1 : 0.96,
              }}
              transition={{ duration: shouldReduceMotion ? 0.35 : 0.72, ease: [0.22, 1, 0.36, 1] }}
              style={{ width: `${dims.cardW}px`, zIndex: idx + 1 }}
              className="absolute rounded-[3px] border border-[#fbf6f1]/80 bg-[#fbf6f1] p-2 pb-2.5 shadow-[0_18px_40px_rgba(8,3,16,0.52)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9c98c]"
            >
              <div
                className="w-full overflow-hidden rounded-[1px] bg-[#2a173d]"
                style={{ width: `${dims.imgW}px`, height: `${dims.imgH}px` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url || photo.previewUrl}
                  alt={photo.caption || `Moment ${idx + 1}`}
                  loading="eager"
                  decoding="async"
                  className="block h-full w-full object-contain"
                />
              </div>
              {isTop && photo.caption ? (
                <p className="mt-1.5 line-clamp-2 break-words text-center font-script text-[16px] leading-snug text-[#3d1d5c]">
                  {photo.caption}
                </p>
              ) : null}
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

/**
 * Memory Moment — calm intermediate scene showing 3 to 4 uncropped Polaroids
 * woven naturally between the main scenes when there are many photos.
 */
export function MemoryMomentScene({ photos = [], embedded = false, onOpenPhoto }) {
  const shouldReduceMotion = useReducedMotion();
  const vp = useViewportSize();
  if (!photos || photos.length === 0) return null;

  const tilts = [-2.2, 2.0, -1.6, 1.8];
  const cellMaxH = vp.isSideBySide
    ? Math.max(96, Math.round((vp.vh - 150) / 1.15))
    : Math.max(110, Math.round((vp.vh - 190) / 2.2));
  const cellMaxW = vp.isSideBySide
    ? Math.min(200, Math.round((vp.vw - 80) / Math.max(2, photos.length)))
    : Math.min(205, Math.round((vp.vw - 56) / 2));

  return (
    <section
      aria-label="Memory moment"
      className={`relative flex ${embedded ? 'h-full' : 'h-dvh'} flex-col items-center justify-center overflow-hidden px-5 pt-14 pb-11 text-center text-[#fbf6f1]`}
    >
      <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.28em] text-[#e9c98c]/82">
        A few more memories
      </p>

      <div
        className={`flex w-full flex-wrap items-center justify-center gap-3.5 sm:gap-5 ${
          vp.isSideBySide ? 'max-w-5xl' : 'max-w-[440px]'
        }`}
      >
        {photos.slice(0, 4).map((photo, idx) => {
          const ratio = getPhotoAspect(photo);
          let imgW = Math.max(88, cellMaxW - 14);
          let imgH = imgW / ratio;
          if (imgH > cellMaxH - 22) {
            imgH = Math.max(76, cellMaxH - 22);
            imgW = imgH * ratio;
          }
          const tilt = tilts[idx % tilts.length];

          return (
            <motion.button
              key={photo.id || idx}
              type="button"
              onClick={() => onOpenPhoto?.(photo)}
              aria-label={photo.caption ? `View photo: ${photo.caption}` : 'View memory'}
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, rotate: tilt * 1.3 }}
              animate={{ opacity: 1, y: 0, rotate: tilt }}
              transition={{
                delay: shouldReduceMotion ? 0 : idx * 0.14,
                duration: shouldReduceMotion ? 0.35 : 0.7,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{ width: `${Math.round(imgW + 14)}px` }}
              className="max-w-full rounded-[3px] border border-[#fbf6f1]/75 bg-[#fbf6f1] p-1.5 pb-2.5 shadow-[0_14px_34px_rgba(8,3,16,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c]"
            >
              <div
                className="w-full overflow-hidden rounded-[1px] bg-[#2a173d]"
                style={{ width: `${Math.round(imgW)}px`, height: `${Math.round(imgH)}px` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo.url || photo.previewUrl}
                  alt={photo.caption || 'Memory photo'}
                  loading="eager"
                  decoding="async"
                  className="block h-full w-full object-contain"
                />
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
}

// Five stars arranged in a gentle heart silhouette (viewBox 0 0 300 220)
const HEART_STARS = [
  { x: 98, y: 66 },
  { x: 202, y: 66 },
  { x: 58, y: 118 },
  { x: 150, y: 194 },
  { x: 242, y: 118 },
];

/**
 * Scene 7 — Things I love about you:
 * Five glowing stars arranged in a heart silhouette. Each tap lights a star
 * and opens one reason. When all stars are lit, golden lines join into a heart.
 */
export function Scene7FiveStars({
  reasons = [],
  photos = [],
  paused = false,
  isVisible = true,
  onOpenPhoto,
  onDone,
}) {
  const shouldReduceMotion = useReducedMotion();
  const shown = reasons.slice(0, 5);
  const [lit, setLit] = useState([]);
  const [activeIdx, setActiveIdx] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const hasPhotos = photos.length > 0;

  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  if (shown.length === 0) return null;

  const allLit = lit.length >= shown.length;

  function tapStar(idx) {
    setActiveIdx(idx);
    setLit((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  }

  return (
    <SceneSplitStage
      ariaLabel="Things I love about you"
      photos={photos}
      paused={paused}
      isVisible={isVisible}
      compact
      holdLast
      onOpenPhoto={onOpenPhoto}
    >
      <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#e9c98c]/88">
        Things I love about you
      </p>
      <p className="mt-1 text-xs text-[#fbf6f1]/62" aria-live="polite">
        {lit.length} / {shown.length} stars lit
      </p>

      <div
        className={`relative mt-2 aspect-[300/220] w-full ${
          hasPhotos ? 'max-w-[200px] sm:max-w-[230px]' : 'max-w-[300px]'
        }`}
      >
        <svg viewBox="0 0 300 220" fill="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {allLit ? (
            <motion.path
              d="M150 96 C132 58, 98 48, 98 66 C76 68, 52 90, 58 118 C66 154, 114 176, 150 194 C186 176, 234 154, 242 118 C248 90, 224 68, 202 66 C202 48, 168 58, 150 96 Z"
              stroke="#e9c98c"
              strokeOpacity="0.72"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={shouldReduceMotion ? { opacity: 0 } : { pathLength: 0, opacity: 0.9 }}
              animate={shouldReduceMotion ? { opacity: 0.8 } : { pathLength: 1, opacity: 0.88 }}
              transition={{ duration: shouldReduceMotion ? 0.5 : 1.7, ease: 'easeInOut' }}
            />
          ) : null}
        </svg>

        {shown.map((_, idx) => {
          const pos = HEART_STARS[idx % HEART_STARS.length];
          const isLit = lit.includes(idx);
          const isCurrent = activeIdx === idx;

          return (
            <button
              key={idx}
              type="button"
              onClick={() => tapStar(idx)}
              aria-label={`Reason star ${idx + 1}${isLit ? ' (lit)' : ''}`}
              aria-pressed={isLit}
              style={{
                left: `${(pos.x / 300) * 100}%`,
                top: `${(pos.y / 220) * 100}%`,
              }}
              className="absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#e9c98c]"
            >
              <motion.span
                aria-hidden="true"
                animate={{
                  scale: isCurrent ? 1.24 : isLit ? 1.08 : 0.9,
                  opacity: isLit ? 1 : 0.65,
                }}
                transition={{ duration: 0.35 }}
                className="relative flex h-full w-full items-center justify-center"
              >
                {isLit ? (
                  <span
                    className="absolute h-9 w-9 rounded-full blur-md"
                    style={{
                      background: isCurrent
                        ? 'radial-gradient(circle, rgba(229,143,168,0.68) 0%, transparent 72%)'
                        : 'radial-gradient(circle, rgba(233,201,140,0.52) 0%, transparent 72%)',
                    }}
                  />
                ) : null}
                <svg width={hasPhotos ? '22' : '26'} height={hasPhotos ? '22' : '26'} viewBox="0 0 24 24" fill="none">
                  <path
                    d="M12 1.5 L14.4 9.1 L22.5 12 L14.4 14.9 L12 22.5 L9.6 14.9 L1.5 12 L9.6 9.1 Z"
                    fill={isCurrent ? '#e58fa8' : isLit ? '#e9c98c' : '#fbf6f1'}
                  />
                </svg>
              </motion.span>
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex min-h-[54px] max-w-sm flex-col items-center justify-center">
        {activeIdx !== null ? (
          <motion.p
            key={activeIdx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className={`break-words font-display italic leading-snug text-[#fbf6f1] ${
              hasPhotos ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-[1.65rem]'
            }`}
          >
            {shown[activeIdx]}
          </motion.p>
        ) : (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: showHint ? 0.72 : 0 }}
            className="text-xs uppercase tracking-[0.2em] text-[#e9c98c]"
          >
            Tap each star in the sky
          </motion.p>
        )}
      </div>

      {allLit ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: shouldReduceMotion ? 0.1 : 0.4, duration: 0.5 }}
          className="mt-2 flex flex-col items-center gap-2"
        >
          <p className="font-script text-xl text-[#e58fa8] sm:text-2xl">
            Every reason makes a heart.
          </p>
          {onDone ? (
            <button
              type="button"
              onClick={onDone}
              className="inline-flex min-h-[40px] items-center rounded-full border border-[#e9c98c]/55 bg-[#160a26]/60 px-5 py-1.5 text-xs font-medium text-[#e9c98c] hover:bg-[#3d1d5c]/60"
            >
              Continue
            </button>
          ) : null}
        </motion.div>
      ) : null}
    </SceneSplitStage>
  );
}

/**
 * Scene 8 — Open when you smile:
 * Small ribboned gift box. Tapping unties the ribbon and rises a delicate promise slip.
 */
export function Scene8Promises({
  promises = [],
  photos = [],
  paused = false,
  isVisible = true,
  onOpenPhoto,
  onDone,
}) {
  const shouldReduceMotion = useReducedMotion();
  const shown = promises.slice(0, 3);
  const [openedCount, setOpenedCount] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const hasPhotos = photos.length > 0;

  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  if (shown.length === 0) return null;

  const isOpen = openedCount > 0;
  const activeIdx = isOpen ? (openedCount - 1) % shown.length : -1;
  const allSeen = openedCount >= shown.length;

  function handleOpen() {
    setOpenedCount((prev) => prev + 1);
  }

  return (
    <SceneSplitStage
      ariaLabel="Open when you smile"
      photos={photos}
      paused={paused}
      isVisible={isVisible}
      compact
      holdLast
      onOpenPhoto={onOpenPhoto}
    >
      <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#e9c98c]/88">
        Open when you smile
      </p>

      <div className={`flex w-full max-w-xs items-end justify-center ${hasPhotos ? 'mt-3 min-h-[84px]' : 'mt-6 min-h-[112px]'}`}>
        {isOpen ? (
          <motion.div
            key={openedCount}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, rotate: -1.5 }}
            animate={{ opacity: 1, y: 0, rotate: openedCount % 2 === 0 ? 1.1 : -1.1 }}
            transition={{ duration: shouldReduceMotion ? 0.35 : 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="w-full rounded-[3px] border border-[#e9c98c]/60 bg-[#fbf6f1] px-4 py-3 text-[#2b153c] shadow-[0_18px_42px_rgba(8,3,16,0.5)]"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7a3b5e]">
              Promise {activeIdx + 1} of {shown.length}
            </p>
            <p className="mt-1.5 break-words font-display text-lg italic leading-snug sm:text-xl">
              {shown[activeIdx]}
            </p>
          </motion.div>
        ) : null}
      </div>

      <button
        type="button"
        onClick={handleOpen}
        aria-label={isOpen ? 'Read next promise' : 'Tap to untie the ribbon and open your promise'}
        className={`group relative flex items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9c98c] ${
          hasPhotos ? 'mt-2 h-24 w-28' : 'mt-4 h-36 w-36'
        }`}
      >
        <svg viewBox="0 0 140 130" className={hasPhotos ? 'h-24 w-28' : 'h-32 w-36'} fill="none" aria-hidden="true">
          <rect x="26" y="54" width="88" height="62" rx="6" fill="#5e2a50" stroke="#e9c98c" strokeOpacity="0.45" strokeWidth="1.5" />
          <rect x="63" y="54" width="14" height="62" fill="#e9c98c" fillOpacity="0.9" />

          <motion.g
            animate={
              isOpen
                ? shouldReduceMotion
                  ? { opacity: 0.25 }
                  : { y: 12, x: 46, rotate: 24, opacity: 0.32 }
                : { y: 0, x: 0, rotate: 0, opacity: 1 }
            }
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: '70px 48px' }}
          >
            <rect x="20" y="38" width="100" height="18" rx="4" fill="#7a3b5e" stroke="#e9c98c" strokeOpacity="0.6" strokeWidth="1.5" />
            <rect x="63" y="38" width="14" height="18" fill="#e9c98c" />
            <path d="M70 38 C52 14, 34 26, 48 38 Z" fill="#e58fa8" fillOpacity="0.9" />
            <path d="M70 38 C88 14, 106 26, 92 38 Z" fill="#e58fa8" fillOpacity="0.9" />
            <circle cx="70" cy="37" r="5.5" fill="#e9c98c" />
          </motion.g>
        </svg>
      </button>

      <div className="mt-2 flex flex-col items-center gap-2">
        {!isOpen ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: showHint ? 0.76 : 0 }}
            className="text-xs uppercase tracking-[0.2em] text-[#e9c98c]"
          >
            Tap the gift box
          </motion.p>
        ) : (
          <p className="text-xs text-[#fbf6f1]/70">
            {shown.length > 1
              ? allSeen
                ? 'Tap the box to read them again'
                : `Tap for promise ${activeIdx + 2} of ${shown.length}`
              : 'Always meant for you'}
          </p>
        )}

        {allSeen && onDone ? (
          <button
            type="button"
            onClick={onDone}
            className="inline-flex min-h-[40px] items-center rounded-full border border-[#e9c98c]/55 bg-[#160a26]/60 px-5 py-1.5 text-xs font-medium text-[#e9c98c] hover:bg-[#3d1d5c]/60"
          >
            Continue
          </button>
        ) : null}
      </div>
    </SceneSplitStage>
  );
}

const SPARKS = [
  { left: '12%', delay: 0.1, dur: 4.8 },
  { left: '22%', delay: 1.4, dur: 5.4 },
  { left: '34%', delay: 0.6, dur: 4.3 },
  { left: '46%', delay: 2.0, dur: 5.1 },
  { left: '58%', delay: 0.9, dur: 4.6 },
  { left: '70%', delay: 1.8, dur: 5.2 },
  { left: '82%', delay: 0.3, dur: 4.9 },
  { left: '90%', delay: 2.5, dur: 5.5 },
  { left: '28%', delay: 2.9, dur: 4.7 },
  { left: '64%', delay: 3.1, dur: 5.0 },
];

/**
 * Scene 10 — Ending:
 * "Every star, every photo, every wish…" → "…they all lead back to you."
 * → large gold italic "Happy Birthday, my love." + sender name + golden sparks + Replay.
 */
export function Scene10Ending({
  leadIn = 'Every star, every photo, every wish…',
  bridge = '…they all lead back to you.',
  finalLine = 'Happy Birthday, my love.',
  senderName = '',
  photos = [],
  totalPhotosCount = 0,
  paused = false,
  isVisible = true,
  embedded = false,
  footerAction = null,
  onOpenPhoto,
  onSeeAll,
  onReplay,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [beat, setBeat] = useState(shouldReduceMotion ? 2 : 0);
  const hasPhotos = photos.length > 0;

  useEffect(() => {
    if (shouldReduceMotion || paused || !isVisible || beat >= 2) return undefined;
    const t = window.setTimeout(() => {
      setBeat((prev) => Math.min(2, prev + 1));
    }, 2700);
    return () => window.clearTimeout(t);
  }, [beat, paused, isVisible, shouldReduceMotion]);

  function handleAdvanceBeat(event) {
    if (event.target.closest('button')) return;
    if (beat < 2) setBeat((prev) => prev + 1);
  }

  return (
    <div className={`relative ${embedded ? 'h-full' : 'h-dvh'} w-full overflow-hidden`}>
      {beat === 2 && !shouldReduceMotion && isVisible ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {SPARKS.map((sp, idx) => (
            <motion.span
              key={idx}
              initial={{ y: '105vh', opacity: 0, scale: 0.7 }}
              animate={{ y: '-8vh', opacity: [0, 0.85, 0.55, 0], scale: [0.7, 1.1, 0.8] }}
              transition={{
                duration: sp.dur,
                delay: sp.delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              style={{ left: sp.left }}
              className="absolute top-0 h-1.5 w-1.5 rounded-full bg-[#e9c98c] shadow-[0_0_10px_#e9c98c]"
            />
          ))}
        </div>
      ) : null}

      <SceneSplitStage
        ariaLabel="Ending wish"
        photos={photos}
        paused={paused}
        isVisible={isVisible}
        holdLast
        onOpenPhoto={onOpenPhoto}
        onClick={handleAdvanceBeat}
      >
        <div className="relative z-10 flex max-w-md flex-col items-center">
          {beat === 0 ? (
            <motion.p
              key="beat-0"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className={`break-words font-display italic leading-snug text-[#fbf6f1]/92 ${
                hasPhotos ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {leadIn}
            </motion.p>
          ) : null}

          {beat === 1 ? (
            <motion.p
              key="beat-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className={`break-words font-display italic leading-snug text-[#e9c98c] ${
                hasPhotos ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {bridge}
            </motion.p>
          ) : null}

          {beat === 2 ? (
            <motion.div
              key="beat-2"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.4 : 1.0 }}
              className="flex flex-col items-center"
            >
              <h2
                className={`break-words font-display font-medium italic leading-[1.08] text-[#e9c98c] ${
                  hasPhotos ? 'text-4xl sm:text-5xl' : 'text-5xl sm:text-6xl'
                }`}
                style={{ textShadow: '0 0 34px rgba(233,201,140,0.34)' }}
              >
                {finalLine}
              </h2>
              {senderName ? (
                <p className={`font-script text-[#e58fa8] ${hasPhotos ? 'mt-3 text-2xl' : 'mt-5 text-3xl'}`}>
                  — {senderName}
                </p>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onReplay}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#e9c98c]/55 bg-[#160a26]/60 px-6 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[#e9c98c] backdrop-blur-xs hover:bg-[#3d1d5c]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Replay
                </button>

                {totalPhotosCount > 0 && onSeeAll ? (
                  <button
                    type="button"
                    onClick={onSeeAll}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#fbf6f1]/35 bg-[#160a26]/55 px-5 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#fbf6f1] backdrop-blur-xs hover:border-[#e9c98c]/60 hover:text-[#e9c98c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c]"
                  >
                    <Images className="h-3.5 w-3.5" aria-hidden="true" />
                    See all{totalPhotosCount > 1 ? ` (${totalPhotosCount})` : ''}
                  </button>
                ) : null}
              </div>

              {footerAction ? <div className="mt-4">{footerAction}</div> : null}
            </motion.div>
          ) : null}
        </div>
      </SceneSplitStage>
    </div>
  );
}
