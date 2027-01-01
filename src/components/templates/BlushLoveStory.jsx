'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { SmartPhoto } from '@/components/ui/SmartPhoto';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import {
  FinaleHeartShower,
  HeartDouble,
  HeartSketch,
  HeartSolid,
  RibbonBowSvg,
  RoseClusterSvg,
  ThreeLayerAmbient,
  useInViewport,
} from '@/components/templates/blush/BlushArt';
import {
  BlushOpeningCover,
  BlushWishHero,
} from '@/components/templates/blush/BlushOpening';

// Original subtle SVG paper grain data URI (zero external assets).
const PAPER_GRAIN_BG = `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='0.055'/></svg>`
)}")`;

const POLAROID_TILTS = [-2.4, 2.1, -1.7, 2.5, -2.0, 1.8];
const FLIP_TILTS = [-1.8, 1.6, -1.2, 2.1, -1.5, 1.4];

// Symmetric 10-photo heart constellation (center cx, cy in %).
const HEART_SLOTS_10 = [
  { cx: 29, cy: 16, rot: -8, fx: -90, fy: -70 },
  { cx: 71, cy: 16, rot: 8, fx: 90, fy: -70 },
  { cx: 14, cy: 36, rot: -10, fx: -120, fy: -10 },
  { cx: 50, cy: 29, rot: 1, fx: 0, fy: -90 },
  { cx: 86, cy: 36, rot: 10, fx: 120, fy: -10 },
  { cx: 25, cy: 56, rot: -5, fx: -100, fy: 30 },
  { cx: 50, cy: 51, rot: -1, fx: 0, fy: 0 },
  { cx: 75, cy: 56, rot: 5, fx: 100, fy: 30 },
  { cx: 37, cy: 74, rot: -4, fx: -70, fy: 80 },
  { cx: 63, cy: 74, rot: 4, fx: 70, fy: 80 },
];

const CAKE_BURST_PIECES = [
  { dx: -78, dy: -68, rot: -120, color: '#b8324f', kind: 'heart' },
  { dx: -52, dy: -95, rot: -60, color: '#f4b942', kind: 'pill' },
  { dx: -24, dy: -108, rot: 45, color: '#e88aa0', kind: 'heart' },
  { dx: 0, dy: -118, rot: 0, color: '#f05d4e', kind: 'dot' },
  { dx: 26, dy: -106, rot: -40, color: '#b8324f', kind: 'heart' },
  { dx: 54, dy: -94, rot: 75, color: '#2a9d8f', kind: 'pill' },
  { dx: 82, dy: -66, rot: 130, color: '#e88aa0', kind: 'heart' },
  { dx: -92, dy: -34, rot: -90, color: '#f4b942', kind: 'dot' },
  { dx: 92, dy: -34, rot: 90, color: '#f05d4e', kind: 'pill' },
  { dx: -64, dy: -46, rot: 55, color: '#f6a8b8', kind: 'dot' },
  { dx: 64, dy: -46, rot: -55, color: '#f4b942', kind: 'heart' },
  { dx: -16, dy: -74, rot: 110, color: '#b8324f', kind: 'pill' },
  { dx: 18, dy: -74, rot: -110, color: '#2a9d8f', kind: 'dot' },
  { dx: 0, dy: -82, rot: 25, color: '#e88aa0', kind: 'heart' },
];

function WashiTape({ variant = 'blush', className = '' }) {
  const styles = {
    blush: {
      background:
        'repeating-linear-gradient(45deg, rgba(244,193,205,0.82) 0px, rgba(244,193,205,0.82) 6px, rgba(255,244,246,0.82) 6px, rgba(255,244,246,0.82) 12px)',
    },
    rose: {
      background:
        'linear-gradient(90deg, rgba(212,102,126,0.44), rgba(235,152,171,0.56), rgba(212,102,126,0.44))',
    },
    cream: {
      background:
        'repeating-linear-gradient(-45deg, rgba(233,210,192,0.78) 0px, rgba(233,210,192,0.78) 5px, rgba(255,250,242,0.78) 5px, rgba(255,250,242,0.78) 10px)',
    },
  };

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block h-5 w-20 rounded-[2px] shadow-[0_1px_2px_rgba(59,36,40,0.08)] ${className}`}
      style={styles[variant] || styles.blush}
    />
  );
}

function DoodleSparkle({ className = '', size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2 L13.4 9.2 L20.5 11 L13.4 12.8 L12 20 L10.6 12.8 L3.5 11 L10.6 9.2 Z"
        stroke="#b8324f"
        strokeWidth="1.2"
        strokeLinejoin="round"
        opacity="0.55"
      />
    </svg>
  );
}

/**
 * Hand-drawn heart-loop SVG underline that draws itself on scroll/entry.
 */
function DrawingUnderline({ shouldReduceMotion, className = '' }) {
  return (
    <svg viewBox="0 0 260 22" fill="none" className={`h-5 w-52 ${className}`} aria-hidden="true">
      <motion.path
        d="M4 13 C 54 4, 118 19, 178 9 C 190 7, 198 11, 194 16 C 190 20, 182 15, 186 9 C 192 2, 224 10, 256 6"
        stroke="#b8324f"
        strokeWidth="2.3"
        strokeLinecap="round"
        initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={shouldReduceMotion ? { duration: 0.01 } : { duration: 1.05, ease: 'easeOut' }}
      />
    </svg>
  );
}

/**
 * Gentle scrapbook divider between shifting cream ↔ blush sections.
 * Loops pause automatically when scrolled off-screen or when tab is hidden.
 */
function ScrapbookDivider({ variant = 'thread', shouldAnimate }) {
  const ref = useRef(null);
  const inView = useInViewport(ref);
  const run = shouldAnimate && inView;

  if (variant === 'garland') {
    return (
      <div ref={ref} aria-hidden="true" className="relative flex items-center justify-center py-4">
        <svg viewBox="0 0 320 40" fill="none" className="h-9 w-full max-w-sm">
          <motion.path
            d="M8 14 Q 80 34, 160 16 T 312 16"
            stroke="#d9a4b1"
            strokeWidth="1.4"
            strokeDasharray="4 4"
            initial={shouldAnimate ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 0.7 }}
            whileInView={{ pathLength: 1, opacity: 0.85 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </svg>
        <motion.span
          animate={run ? { y: [-2, 3, -2], rotate: [-6, 6, -6] } : undefined}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute"
        >
          <HeartDouble size={20} fill="#e898a8" />
        </motion.span>
      </div>
    );
  }

  if (variant === 'hearts') {
    return (
      <div ref={ref} aria-hidden="true" className="flex items-center justify-center gap-4 py-4">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={run ? { y: [0, i === 1 ? -5 : -3, 0], opacity: [0.45, 0.95, 0.45] } : undefined}
            transition={{ duration: 2.8, delay: i * 0.35, repeat: Infinity, ease: 'easeInOut' }}
          >
            {i === 1 ? (
              <HeartSketch size={22} stroke="#b8324f" />
            ) : (
              <HeartSolid size={12} fill="#e598ab" />
            )}
          </motion.span>
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} aria-hidden="true" className="relative flex items-center justify-center py-3">
      <svg viewBox="0 0 280 34" fill="none" className="h-8 w-full max-w-xs">
        <motion.path
          d="M12 22 C 74 4, 140 32, 206 12 C 234 4, 256 16, 268 18"
          stroke="#c97a8e"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeDasharray="5 5"
          initial={shouldAnimate ? { pathLength: 0, opacity: 0 } : { pathLength: 1, opacity: 0.65 }}
          whileInView={{ pathLength: 1, opacity: 0.75 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, ease: 'easeOut' }}
        />
      </svg>
      <motion.span
        animate={run ? { rotate: [0, 18, 0], scale: [0.95, 1.08, 0.95] } : undefined}
        transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute"
      >
        <DoodleSparkle size={18} />
      </motion.span>
    </div>
  );
}

/**
 * Natural-ratio Polaroid that swings in from its taped corner with a little heart pop!
 */
function NaturalPolaroid({ photo, index, tilt, shouldReduceMotion, onOpenFull }) {
  const isRight = index % 2 === 1;
  const tape = index % 3 === 0 ? 'blush' : index % 3 === 1 ? 'cream' : 'rose';

  const [detectedRatio, setDetectedRatio] = useState(
    photo.width && photo.height ? photo.width / photo.height : null
  );
  const [loaded, setLoaded] = useState(false);
  const [popped, setPopped] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setDetectedRatio(img.naturalWidth / img.naturalHeight);
      setLoaded(true);
    }
  }, [photo.previewUrl]);

  const ratio = detectedRatio || 1;
  const isPortrait = ratio < 0.92;

  return (
    <motion.figure
      initial={
        shouldReduceMotion
          ? { opacity: 1, y: 0, rotate: tilt }
          : { opacity: 0, y: -18, rotate: isRight ? tilt + 8 : tilt - 8 }
      }
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      onViewportEnter={() => setPopped(true)}
      viewport={{ once: true, amount: 0.2 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.01 }
          : { duration: 0.72, type: 'spring', stiffness: 120, damping: 14 }
      }
      style={{ transformOrigin: '50% -10px' }}
      className={`relative rounded-[3px] border border-[#e7cbd0] bg-[#fffdf9] p-2 pb-3.5 shadow-[0_14px_30px_rgba(59,36,40,0.11)] ${
        isPortrait ? 'w-[86%] max-w-[330px]' : 'w-[94%] max-w-[400px]'
      } ${isRight ? 'ml-auto mr-1' : 'ml-1 mr-auto'}`}
    >
      {/* Animated tape settling on corner */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.38, delay: 0.14 }}
        className={`absolute -top-3 z-20 ${isRight ? 'right-6 rotate-6' : 'left-6 -rotate-6'}`}
      >
        <WashiTape variant={tape} />
      </motion.div>

      {/* Tiny one-shot heart pop at opposite corner when Polaroid lands */}
      {popped && !shouldReduceMotion ? (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0, opacity: 0, y: 6 }}
          animate={{ scale: [0, 1.25, 0.9], opacity: [0, 1, 0], y: -22 }}
          transition={{ duration: 0.95, delay: 0.28, ease: 'easeOut' }}
          className={`pointer-events-none absolute -top-2 z-30 ${
            isRight ? 'left-3' : 'right-3'
          }`}
        >
          <HeartSolid size={15} fill="#b8324f" />
        </motion.span>
      ) : null}

      <button
        type="button"
        onClick={() => onOpenFull(index)}
        aria-label={`View photo ${index + 1} full size`}
        className="relative block w-full overflow-hidden rounded-[2px] bg-[#f6e5e0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8324f]"
        style={{ aspectRatio: `${ratio}` }}
      >
        {!loaded ? (
          <div
            aria-hidden="true"
            className={`absolute inset-0 bg-[#f1dce0] ${shouldReduceMotion ? '' : 'animate-pulse'}`}
          />
        ) : null}

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src={photo.previewUrl}
          alt={photo.caption || `Memory ${index + 1}`}
          loading={index < 3 ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
              setDetectedRatio(img.naturalWidth / img.naturalHeight);
            }
            setLoaded(true);
          }}
          className={`block h-full w-full transition-opacity ${
            shouldReduceMotion ? 'duration-0' : 'duration-500'
          } ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </button>

      {photo.caption || photo.milestoneDate ? (
        <figcaption className="mt-2.5 px-1">
          {photo.milestoneDate ? (
            <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#b8324f]">
              {photo.milestoneDate}
            </span>
          ) : null}
          {photo.caption ? (
            <p className="mt-0.5 font-script text-[22px] leading-snug text-[#3b2428]">
              {photo.caption}
            </p>
          ) : null}
        </figcaption>
      ) : null}
    </motion.figure>
  );
}

/**
 * Interactive "Reasons I love you" card that deals in sequentially like a fanned love note.
 */
function ReasonFlipCard({ reason, index, tilt, shouldReduceMotion }) {
  const [flipped, setFlipped] = useState(false);
  const tapeVariants = ['blush', 'cream', 'rose'];

  return (
    <motion.div
      initial={
        shouldReduceMotion
          ? { opacity: 1, x: 0, y: 0, rotate: tilt }
          : {
              opacity: 0,
              x: index % 2 === 0 ? -34 : 34,
              y: 18,
              rotate: index % 2 === 0 ? -9 : 9,
            }
      }
      whileInView={{ opacity: 1, x: 0, y: 0, rotate: tilt }}
      viewport={{ once: true, amount: 0.2 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.01 }
          : { duration: 0.56, delay: Math.min(index * 0.09, 0.45), ease: [0.22, 1, 0.36, 1] }
      }
      className={`relative ${index % 2 === 1 ? 'sm:mt-6 sm:ml-4' : 'sm:mr-4'}`}
    >
      <WashiTape
        variant={tapeVariants[index % tapeVariants.length]}
        className={`absolute -top-2.5 z-20 ${
          index % 2 === 0 ? 'left-6 -rotate-6' : 'right-6 rotate-6'
        }`}
      />

      <button
        type="button"
        onClick={() => setFlipped((prev) => !prev)}
        aria-pressed={flipped}
        aria-label={
          flipped
            ? `Reason ${index + 1}: ${reason}. Tap to flip back.`
            : `Reason ${index + 1}. Tap to read.`
        }
        className="group relative block min-h-[144px] w-full rounded-sm border border-[#e7cbd0] p-5 text-left shadow-[0_8px_22px_rgba(59,36,40,0.08)] transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8324f]"
        style={{
          backgroundColor: flipped ? '#f9e3e8' : '#fffdf9',
          backgroundImage: PAPER_GRAIN_BG,
        }}
      >
        <AnimatePresence mode="wait">
          {!flipped ? (
            <motion.div
              key="front"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, rotateY: -90 }}
              animate={{ opacity: 1, rotateY: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, rotateY: 90 }}
              transition={shouldReduceMotion ? { duration: 0.01 } : { duration: 0.28 }}
              className="flex h-full min-h-[104px] flex-col items-center justify-center text-center"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f8dde3]">
                {index % 3 === 1 ? (
                  <HeartDouble size={19} fill="#e898a8" />
                ) : index % 3 === 2 ? (
                  <HeartSketch size={18} stroke="#b8324f" />
                ) : (
                  <HeartSolid size={18} fill="#b8324f" />
                )}
              </span>
              <p className="mt-2 font-script text-2xl font-semibold text-[#b8324f]">
                Reason #{index + 1}
              </p>
              <p className="mt-0.5 text-[11px] text-[#7a585e]">Tap to flip</p>
            </motion.div>
          ) : (
            <motion.div
              key="back"
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, rotateY: 90 }}
              animate={{ opacity: 1, rotateY: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, rotateY: -90 }}
              transition={shouldReduceMotion ? { duration: 0.01 } : { duration: 0.28 }}
              className="flex h-full min-h-[104px] flex-col justify-between"
            >
              <p className="font-script text-[22px] leading-snug text-[#3b2428]">{reason}</p>
              <span className="mt-2 text-[10px] uppercase tracking-[0.14em] text-[#b8324f]/75">
                Tap to flip back
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </button>
    </motion.div>
  );
}

/**
 * Self-writing lined-paper letter with an animated crimson heart wax-seal stamp!
 */
function SelfWritingLetter({ headline, message, sender, shouldReduceMotion }) {
  const containerRef = useRef(null);
  const [started, setStarted] = useState(Boolean(shouldReduceMotion));
  const [skipped, setSkipped] = useState(Boolean(shouldReduceMotion));
  const [charCount, setCharCount] = useState(shouldReduceMotion ? message.length : 0);

  useEffect(() => {
    if (shouldReduceMotion || started) return undefined;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      const t = window.setTimeout(() => setStarted(true), 0);
      return () => window.clearTimeout(t);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldReduceMotion, started]);

  const isComplete = skipped || shouldReduceMotion || charCount >= message.length;

  useEffect(() => {
    if (!started || isComplete) return undefined;
    const timer = window.setTimeout(() => {
      setCharCount((prev) => Math.min(message.length, prev + 2));
    }, 26);
    return () => window.clearTimeout(timer);
  }, [charCount, isComplete, message.length, started]);

  const visibleText = isComplete ? message : message.slice(0, charCount);

  return (
    <div ref={containerRef} className="relative mx-auto max-w-md -rotate-[0.6deg]">
      <RibbonBowSvg
        size={68}
        className="absolute -top-6 left-1/2 z-30 -translate-x-1/2"
      />
      <WashiTape variant="rose" className="absolute -top-2.5 left-5 z-20 -rotate-6" />
      <WashiTape variant="cream" className="absolute -top-2.5 right-5 z-20 rotate-6" />

      <article
        className="relative overflow-hidden rounded-sm border border-[#e7cbd0] px-5 pb-9 pt-8 shadow-[0_12px_30px_rgba(59,36,40,0.09)] sm:px-7"
        style={{
          backgroundColor: '#fffcf7',
          backgroundImage: `repeating-linear-gradient(180deg, transparent 0px, transparent 31px, rgba(231,203,208,0.45) 31px, rgba(231,203,208,0.45) 32px), ${PAPER_GRAIN_BG}`,
          backgroundPosition: '0 40px, 0 0',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-9 top-0 w-px bg-[#e7a2b2]/55"
        />

        <div className="relative pl-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-script text-3xl font-semibold text-[#b8324f]">{headline}</h2>
            {!isComplete ? (
              <button
                type="button"
                onClick={() => {
                  setSkipped(true);
                  setCharCount(message.length);
                }}
                className="rounded-full border border-[#e7cbd0] bg-[#fdf6ef] px-3 py-1 text-[11px] font-medium text-[#7a585e] hover:text-[#3b2428]"
              >
                Read full letter
              </button>
            ) : null}
          </div>

          <p className="mt-4 min-h-[140px] whitespace-pre-line font-sans text-[15px] leading-8 text-[#3b2428]">
            {visibleText}
            {!isComplete ? (
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-[#b8324f] align-middle"
              />
            ) : null}
          </p>

          {sender && isComplete ? (
            <motion.p
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 font-script text-3xl text-[#b8324f]"
            >
              With all my love, {sender}
            </motion.p>
          ) : null}
        </div>

        {/* Heart wax-seal stamp presses onto the letter corner */}
        <motion.div
          aria-hidden="true"
          initial={
            shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 1.7, opacity: 0, rotate: -18 }
          }
          animate={started ? { scale: 1, opacity: 1, rotate: -8 } : undefined}
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : { type: 'spring', stiffness: 220, damping: 14, delay: 0.35 }
          }
          className="absolute bottom-3.5 right-4 flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#f4b6c4]/65 shadow-md"
          style={{
            background: 'radial-gradient(circle at 35% 32%, #cf4766 0%, #9b223d 100%)',
          }}
        >
          <HeartSolid size={18} fill="#fff3ee" />
        </motion.div>
      </article>
    </div>
  );
}

/**
 * Illustrated layered birthday cake with flickering candle (pauses when off-screen!).
 */
function IllustratedBirthdayCake({ recipient, shouldReduceMotion, shouldAnimate }) {
  const ref = useRef(null);
  const inView = useInViewport(ref);
  const run = shouldAnimate && inView;

  const [phase, setPhase] = useState('lit');

  return (
    <div
      ref={ref}
      className="relative mx-auto max-w-sm rotate-[1deg] overflow-hidden rounded-sm border border-[#e7cbd0] bg-[#fff5f7] px-6 py-7 text-center shadow-[0_12px_28px_rgba(59,36,40,0.09)]"
    >
      <WashiTape variant="blush" className="absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-2" />
      <DoodleSparkle className="absolute left-3 top-4" size={18} />
      <DoodleSparkle className="absolute right-3 top-6" size={15} />

      <p className="font-script text-3xl text-[#b8324f]">Make a birthday wish</p>
      <p className="mt-1 text-xs text-[#7a585e]">
        {phase === 'lit'
          ? 'Tap the cake (or press Enter) to blow out the candle'
          : 'A wish floating straight to you'}
      </p>

      <div className="relative mx-auto mt-3 flex justify-center">
        {phase === 'out' && !shouldReduceMotion ? (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-10 z-20">
            {CAKE_BURST_PIECES.map((piece, idx) => (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
                animate={{
                  x: piece.dx,
                  y: piece.dy,
                  scale: 1,
                  opacity: [1, 1, 0],
                  rotate: piece.rot,
                }}
                transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                {piece.kind === 'heart' ? (
                  <HeartSolid size={13} fill={piece.color} />
                ) : piece.kind === 'pill' ? (
                  <span className="block h-2 w-4 rounded-full" style={{ backgroundColor: piece.color }} />
                ) : (
                  <span className="block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: piece.color }} />
                )}
              </motion.span>
            ))}
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => phase === 'lit' && setPhase('out')}
          aria-label={phase === 'out' ? 'Birthday candle blown out' : 'Blow out the birthday candle'}
          className="group relative rounded-2xl p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8324f]"
        >
          <svg viewBox="0 0 220 190" className="h-44 w-52" aria-hidden="true">
            {phase === 'lit' ? (
              <motion.circle
                cx="110"
                cy="32"
                r="26"
                fill="#ffd07b"
                fillOpacity="0.28"
                animate={run ? { scale: [0.95, 1.15, 0.98, 1.1, 0.95], opacity: [0.22, 0.4, 0.25, 0.36, 0.22] } : { opacity: 0.26 }}
                style={{ transformOrigin: '110px 32px' }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              />
            ) : null}

            {phase === 'lit' ? (
              <motion.g
                style={{ transformOrigin: '110px 44px' }}
                animate={run ? { scaleY: [1, 1.1, 0.94, 1.06, 1], rotate: [-2.5, 2.5, -1.5, 2, -2.5] } : undefined}
                transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
              >
                <path d="M110 12 C 120 24, 122 36, 110 46 C 98 36, 100 24, 110 12 Z" fill="#ffae42" />
                <path d="M110 21 C 115 29, 116 36, 110 42 C 104 36, 105 29, 110 21 Z" fill="#fff3bf" />
              </motion.g>
            ) : (
              <motion.path
                d="M110 46 C 103 34, 117 24, 108 12"
                stroke="#7a585e"
                strokeWidth="2.4"
                strokeLinecap="round"
                fill="none"
                initial={{ opacity: 0, pathLength: 0 }}
                animate={{ opacity: [0, 0.75, 0], pathLength: 1, y: -12 }}
                transition={{ duration: 1.1 }}
              />
            )}

            <rect x="108.5" y="45" width="3" height="7" rx="1.5" fill="#3b2428" />
            <rect x="103" y="52" width="14" height="34" rx="4" fill="#fffaf5" stroke="#e7cbd0" strokeWidth="1.5" />
            <path d="M103 62 L117 56 M103 72 L117 66 M103 82 L117 76" stroke="#e88aa0" strokeWidth="3" />

            <rect x="62" y="84" width="96" height="36" rx="10" fill="#fce4e9" stroke="#d99aaa" strokeWidth="1.5" />
            <path d="M62 96 Q 74 110, 86 98 Q 98 114, 110 98 Q 122 112, 134 98 Q 146 110, 158 96 L158 90 Q158 84 150 84 L70 84 Q62 84 62 90 Z" fill="#fffaf5" />
            <circle cx="80" cy="91" r="2.2" fill="#f4b942" />
            <circle cx="138" cy="91" r="2.2" fill="#b8324f" />
            <circle cx="122" cy="110" r="2" fill="#7a917d" />
            <circle cx="94" cy="111" r="2" fill="#b8324f" />

            <rect x="40" y="118" width="140" height="44" rx="12" fill="#f8cdd8" stroke="#d99aaa" strokeWidth="1.5" />
            <rect x="41" y="138" width="138" height="7" fill="#fffaf5" opacity="0.88" />
            <path d="M42 126 Q 54 136, 66 126 Q 78 136, 90 126 Q 102 136, 114 126 Q 126 136, 138 126 Q 150 136, 162 126 Q 170 134, 178 126 L178 122 Q178 118 172 118 L48 118 Q42 118 42 122 Z" fill="#fffaf5" />
            <path d="M110 154 C108 152, 103 148, 103 144 C103 141.5, 105 140, 107.2 140 C108.5 140, 109.5 140.8, 110 142 C110.5 140.8, 111.5 140, 112.8 140 C115 140, 117 141.5, 117 144 C117 148, 112 152, 110 154 Z" fill="#b8324f" opacity="0.85" />

            <ellipse cx="110" cy="164" rx="84" ry="8" fill="#fffaf5" stroke="#e7cbd0" strokeWidth="1.5" />
            <path d="M96 171 L124 171 L130 181 L90 181 Z" fill="#f3dce1" stroke="#e7cbd0" strokeWidth="1.2" />
            <ellipse cx="110" cy="181" rx="26" ry="4" fill="#fffaf5" stroke="#e7cbd0" strokeWidth="1.2" />
          </svg>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'out' ? (
          <motion.div
            key="wish"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 space-y-2"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#b8324f] px-4 py-1.5 text-xs font-medium text-[#fffaf5]">
              <HeartSolid size={12} fill="#fffaf5" />
              Wish made!
            </span>
            <p className="font-script text-2xl leading-snug text-[#3b2428]">
              Happy Birthday, {recipient}! May every dream you held close come true this year.
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function PhotoLightbox({ photos, index, onClose, onNavigate }) {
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
      aria-label={`Full view of photo ${index + 1}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#231317]/92 p-4"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close full photo"
        className="absolute right-4 top-4 rounded-full border border-white/25 bg-black/30 p-2 text-white hover:bg-white/15"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[82dvh] w-full max-w-2xl flex-col items-center gap-3 rounded-xl border border-[#e7cbd0]/35 bg-[#fffdf9] p-3 shadow-2xl"
      >
        <SmartPhoto
          key={photo.id || index}
          src={photo.previewUrl}
          alt={photo.caption || `Memory ${index + 1}`}
          className="h-[62dvh] w-full rounded-lg bg-[#f6e5e0]"
          eager
        />

        <div className="flex w-full items-center justify-between gap-2 px-1 text-[#3b2428]">
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous photo"
            className="inline-flex items-center gap-1 rounded-full border border-[#e7cbd0] px-3 py-1.5 text-xs font-medium hover:bg-[#f8dde3]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Prev
          </button>

          <div className="min-w-0 flex-1 text-center">
            {photo.milestoneDate ? (
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#b8324f]">
                {photo.milestoneDate}
              </p>
            ) : null}
            {photo.caption ? (
              <p className="truncate font-script text-xl text-[#3b2428]">{photo.caption}</p>
            ) : (
              <p className="text-xs text-[#7a585e]">
                {index + 1} / {photos.length}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next photo"
            className="inline-flex items-center gap-1 rounded-full border border-[#e7cbd0] px-3 py-1.5 text-xs font-medium hover:bg-[#f8dde3]"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

function HeartPhotoCollage({
  photos,
  isPartner,
  shouldReduceMotion,
  shouldAnimate,
  onOpenFull,
}) {
  const ref = useRef(null);
  const inViewportNow = useInViewport(ref);
  const [inView, setInView] = useState(Boolean(shouldReduceMotion));
  const [formed, setFormed] = useState(Boolean(shouldReduceMotion));

  // Select up to 10 photos for the heart (explicitly flagged first, then earliest remaining).
  // Any photos beyond those 10 appear below in the lazy-loaded "More memories" gallery.
  const { heartItems, galleryItems } = useMemo(() => {
    const indexed = photos.map((photo, originalIndex) => ({ photo, originalIndex }));
    const flagged = indexed.filter((item) => item.photo.selectedForHeart);
    const unflagged = indexed.filter((item) => !item.photo.selectedForHeart);
    const combined = [...flagged, ...unflagged];
    return {
      heartItems: combined.slice(0, HEART_SLOTS_10.length),
      galleryItems: combined.slice(HEART_SLOTS_10.length),
    };
  }, [photos]);

  useEffect(() => {
    if (shouldReduceMotion || inView) return undefined;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      const t = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(t);
    }

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [inView, shouldReduceMotion]);

  useEffect(() => {
    if (!inView || formed || shouldReduceMotion) return undefined;
    const totalMs = Math.max(800, heartItems.length * 140 + 620);
    const t = window.setTimeout(() => setFormed(true), totalMs);
    return () => window.clearTimeout(t);
  }, [heartItems.length, formed, inView, shouldReduceMotion]);

  const activeSlots = useMemo(() => {
    const n = heartItems.length;
    if (n >= 10) return HEART_SLOTS_10;
    if (n === 9) return HEART_SLOTS_10.slice(0, 9);
    if (n === 8) return [0, 1, 2, 4, 5, 7, 8, 9].map((i) => HEART_SLOTS_10[i]);
    if (n === 7) return [0, 1, 2, 4, 6, 8, 9].map((i) => HEART_SLOTS_10[i]);
    if (n === 6) return [0, 1, 2, 4, 8, 9].map((i) => HEART_SLOTS_10[i]);
    return HEART_SLOTS_10.slice(0, n);
  }, [heartItems.length]);

  const runBeat = formed && shouldAnimate && inViewportNow;

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[490px]">
      <FinaleHeartShower active={formed && inViewportNow} />

      <motion.div
        animate={runBeat ? { scale: [1, 1.03, 1, 1.02, 1] } : { scale: 1 }}
        transition={{ duration: 1.35, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }}
        className="relative z-10 aspect-[1/0.95] w-full"
      >
        <svg viewBox="0 0 300 285" fill="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <path
            d="M150 264 C 138 252, 16 172, 16 88 C 16 40, 52 12, 95 12 C 122 12, 140 28, 150 48 C 160 28, 178 12, 205 12 C 248 12, 284 40, 284 88 C 284 172, 162 252, 150 264 Z"
            fill="#f9dfe5"
            fillOpacity="0.62"
            stroke="#b8324f"
            strokeWidth="2"
            strokeDasharray="6 6"
          />
        </svg>

        {heartItems.map(({ photo, originalIndex }, idx) => {
          const slot = activeSlots[idx] || HEART_SLOTS_10[idx];
          const aspect =
            photo.width && photo.height
              ? Math.max(0.68, Math.min(1.42, photo.width / photo.height))
              : 1;

          return (
            <div
              key={`heart-${photo.id || originalIndex}`}
              style={{
                left: `${slot.cx}%`,
                top: `${slot.cy}%`,
                transform: 'translate(-50%, -50%)',
                width: '26%',
                zIndex: 10 + (idx === 6 ? 5 : 0),
              }}
              className="absolute"
            >
              <motion.button
                type="button"
                onClick={() => onOpenFull(originalIndex)}
                aria-label={`View heart collage photo ${idx + 1} full size`}
                initial={
                  shouldReduceMotion
                    ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: slot.rot }
                    : { opacity: 0, x: slot.fx, y: slot.fy, scale: 0.65, rotate: slot.rot * 2.2 }
                }
                animate={inView ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: slot.rot } : undefined}
                transition={
                  shouldReduceMotion
                    ? { duration: 0.01 }
                    : { duration: 0.62, delay: idx * 0.13, ease: [0.22, 1, 0.36, 1] }
                }
                whileHover={shouldReduceMotion ? undefined : { scale: 1.09 }}
                className="block w-full rounded-[3px] border border-[#e7cbd0] bg-[#fffdf9] p-1 pb-2 shadow-[0_8px_20px_rgba(59,36,40,0.16)] focus-visible:outline-2 focus-visible:outline-[#b8324f]"
              >
                <div
                  className="w-full overflow-hidden rounded-[2px] bg-[#f8ece6]"
                  style={{ aspectRatio: `${aspect}` }}
                >
                  <SmartPhoto
                    src={photo.previewUrl}
                    alt={photo.caption || `Collage photo ${idx + 1}`}
                    className="h-full w-full"
                    placeholderStyle={{ backgroundColor: '#f3e1dc' }}
                    eager={false}
                  />
                </div>
              </motion.button>
            </div>
          );
        })}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[90%] z-20 -translate-x-1/2 -translate-y-1/2"
        >
          <HeartSolid size={20} fill="#b8324f" />
        </span>
      </motion.div>

      {/* Handwritten "I love you" ONLY for partner */}
      {isPartner ? (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.94 }}
          animate={formed ? { opacity: 1, y: 0, scale: 1 } : undefined}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mt-3 flex flex-col items-center text-center"
        >
          <p className="font-script text-5xl font-semibold text-[#b8324f] sm:text-6xl">
            I love you
          </p>
          <DrawingUnderline shouldReduceMotion={shouldReduceMotion} className="-mt-1" />
        </motion.div>
      ) : null}

      <p className="mt-2 text-center text-[11px] text-[#7a585e]">
        Tap any photo in the heart to view it full size
      </p>

      {/* Extra photos beyond the 10 heart slots appear cleanly in a lazy-loaded gallery */}
      {galleryItems.length > 0 ? (
        <div className="mt-8 space-y-4">
          <div className="text-center">
            <p className="font-script text-3xl font-semibold text-[#b8324f]">
              More memories ({galleryItems.length})
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {galleryItems.map(({ photo, originalIndex }) => {
              const aspect =
                photo.width && photo.height
                  ? Math.max(0.68, Math.min(1.45, photo.width / photo.height))
                  : 1;
              return (
                <button
                  key={`extra-${photo.id || originalIndex}`}
                  type="button"
                  onClick={() => onOpenFull(originalIndex)}
                  aria-label={`View photo ${originalIndex + 1} full size`}
                  className="overflow-hidden rounded-[3px] border border-[#e7cbd0] bg-[#fffdf9] p-1.5 pb-2.5 text-left shadow-[0_6px_16px_rgba(59,36,40,0.09)] focus-visible:outline-2 focus-visible:outline-[#b8324f]"
                >
                  <div
                    className="w-full overflow-hidden rounded-[2px] bg-[#f8ece6]"
                    style={{ aspectRatio: `${aspect}` }}
                  >
                    <SmartPhoto
                      src={photo.previewUrl}
                      alt={photo.caption || `Memory ${originalIndex + 1}`}
                      className="h-full w-full"
                      placeholderStyle={{ backgroundColor: '#f3e1dc' }}
                      eager={false}
                    />
                  </div>
                  {photo.caption ? (
                    <p className="mt-1.5 line-clamp-1 px-0.5 font-script text-lg text-[#3b2428]">
                      {photo.caption}
                    </p>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Rich, handmade Blush Love Story template.
 */
export function BlushLoveStory({
  data,
  photos = [],
  reasons = [],
  mode = 'full', // 'full' | 'embedded'
  footerAction = null,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const shouldAnimate = isVisible && !shouldReduceMotion;
  const isEmbedded = mode === 'embedded';

  const [opened, setOpened] = useState(false);
  const [bursts, setBursts] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const burstIdRef = useRef(0);
  const openedAtRef = useRef(0);

  const safePhotos = useMemo(() => (Array.isArray(photos) ? photos : []), [photos]);
  const safeReasons = useMemo(() => (Array.isArray(reasons) ? reasons : []), [reasons]);

  const recipient = data?.recipientName?.trim() || 'Someone special';
  const sender = data?.senderName?.trim() || '';
  const headline = data?.headline?.trim() || `A little book of us`;
  const message = data?.message?.trim() || '';
  const finalReveal =
    data?.finalRevealText?.trim() || 'Forever my favorite person to laugh with.';
  const isBirthday = data?.occasion === 'birthday';
  // Strictly partner-only "I love you" finale line.
  const recipientType = data?.recipientType || 'partner';
  const isPartner = recipientType === 'partner';

  const spawnBurst = useCallback(
    (clientX, clientY) => {
      if (shouldReduceMotion) return;
      const id = burstIdRef.current + 1;
      burstIdRef.current = id;

      const particles = Array.from({ length: 6 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
        const dist = 28 + (i % 2) * 18;
        return {
          dx: Math.cos(angle) * dist,
          dy: Math.sin(angle) * dist - 14,
          size: 11 + (i % 3) * 3,
          color: i % 2 === 0 ? '#b8324f' : '#e88aa0',
        };
      });

      setBursts((prev) => [...prev.slice(-4), { id, x: clientX, y: clientY, particles }]);
      window.setTimeout(() => {
        setBursts((prev) => prev.filter((item) => item.id !== id));
      }, 780);
    },
    [shouldReduceMotion]
  );

  function handleCanvasClick(event) {
    if (!opened) return;
    if (event.target.closest('button, a, input, textarea, select')) return;
    spawnBurst(event.clientX, event.clientY);
  }

  function handleOpen() {
    openedAtRef.current = Date.now();
    setOpened(true);
    if (!isEmbedded && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  }

  function safeOpenLightbox(index) {
    // Ignore stray click/release events right after unsealing the envelope.
    if (Date.now() - openedAtRef.current < 550) return;
    setLightboxIndex(index);
  }

  function handleReplay() {
    setOpened(false);
    setLightboxIndex(null);
    if (!isEmbedded && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  }

  function navigateLightbox(step) {
    if (safePhotos.length === 0) return;
    setLightboxIndex((prev) => {
      if (prev === null) return null;
      return (prev + step + safePhotos.length) % safePhotos.length;
    });
  }

  return (
    <div
      onClick={handleCanvasClick}
      className={`relative overflow-x-clip text-[#3b2428] ${
        isEmbedded ? 'h-[580px] overflow-y-auto' : 'min-h-dvh'
      }`}
      style={{
        backgroundColor: '#fdf6ef',
        backgroundImage: `linear-gradient(180deg, #fdf6ef 0%, #fbeaf0 22%, #fdf6ef 44%, #fae8ee 68%, #fdf6ef 88%, #f8e2e9 100%), ${PAPER_GRAIN_BG}`,
      }}
    >
      {/* Three-depth-layer falling hearts & rose petals */}
      <ThreeLayerAmbient embedded={isEmbedded} />

      {/* Tap heart bursts */}
      {!isEmbedded ? (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
          {bursts.map((burst) => (
            <div key={burst.id} className="absolute" style={{ left: burst.x, top: burst.y }}>
              {burst.particles.map((p, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                  animate={{ x: p.dx, y: p.dy, scale: 1.05, opacity: 0 }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <HeartSolid size={p.size} fill={p.color} />
                </motion.span>
              ))}
            </div>
          ))}
        </div>
      ) : null}

      {/* OPENING COVER — Full-screen wobbling envelope with 2s press-and-hold wax seal */}
      {!opened ? (
        <BlushOpeningCover
          recipient={recipient}
          recipientType={recipientType}
          isEmbedded={isEmbedded}
          onOpen={handleOpen}
        />
      ) : (
        <main className="relative z-10 mx-auto max-w-xl space-y-12 px-5 pb-20 sm:space-y-14 sm:px-6">
          {/* SECTION 1: Full-screen wish burst, letter-drop greeting, Polaroid & scroll cue */}
          <BlushWishHero
            occasion={data?.occasion}
            recipient={recipient}
            recipientType={recipientType}
            heroPhoto={safePhotos[0] || null}
            isEmbedded={isEmbedded}
            onOpenPhoto={safeOpenLightbox}
          />

          <ScrapbookDivider variant="thread" shouldAnimate={shouldAnimate} />

          {/* SECTION 2: Natural-aspect Polaroids (swing in with tape & heart pops) */}
          {safePhotos.length > 0 ? (
            <section
              aria-labelledby="polaroids-heading"
              className="space-y-6 rounded-3xl px-2 py-4 sm:px-3"
              style={{
                background:
                  'radial-gradient(circle at 20% 25%, rgba(248,221,227,0.45) 0%, rgba(253,246,239,0) 65%)',
              }}
            >
              <div className="flex items-end gap-3 pl-1">
                <h2
                  id="polaroids-heading"
                  className="font-script text-4xl font-semibold text-[#b8324f]"
                >
                  Little snapshots
                </h2>
                <RoseClusterSvg size={44} className="mb-0.5 opacity-75" />
              </div>

              <div className="space-y-9">
                {safePhotos.map((photo, idx) => (
                  <NaturalPolaroid
                    key={photo.id || idx}
                    photo={photo}
                    index={idx}
                    tilt={POLAROID_TILTS[idx % POLAROID_TILTS.length]}
                    shouldReduceMotion={shouldReduceMotion}
                    onOpenFull={(i) => setLightboxIndex(i)}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {safePhotos.length > 0 && safeReasons.length > 0 ? (
            <ScrapbookDivider variant="garland" shouldAnimate={shouldAnimate} />
          ) : null}

          {/* SECTION 3: Reason cards deal in */}
          {safeReasons.length > 0 ? (
            <section aria-labelledby="reasons-heading" className="space-y-6">
              <div className="ml-auto max-w-xs rotate-[1.4deg] text-right">
                <h2
                  id="reasons-heading"
                  className="font-script text-4xl font-semibold text-[#b8324f]"
                >
                  Reasons I love you
                </h2>
                <p className="text-xs text-[#7a585e]">Tap each taped note to flip it over</p>
              </div>

              <div className="grid gap-6 pt-1 sm:grid-cols-2">
                {safeReasons.map((reason, idx) => (
                  <ReasonFlipCard
                    key={`${idx}-${reason.slice(0, 12)}`}
                    reason={reason}
                    index={idx}
                    tilt={FLIP_TILTS[idx % FLIP_TILTS.length]}
                    shouldReduceMotion={shouldReduceMotion}
                  />
                ))}
              </div>
            </section>
          ) : null}

          <ScrapbookDivider variant="hearts" shouldAnimate={shouldAnimate} />

          {/* SECTION 4: Self-writing letter with heart seal stamp */}
          <section aria-label="A letter for you" className="pt-2">
            <SelfWritingLetter
              headline={headline}
              message={message}
              sender={sender}
              shouldReduceMotion={shouldReduceMotion}
            />
          </section>

          <ScrapbookDivider variant="thread" shouldAnimate={shouldAnimate} />

          {/* SECTION 5: Illustrated birthday cake (birthdays only) */}
          {isBirthday ? (
            <>
              <section aria-label="Birthday cake and candle">
                <IllustratedBirthdayCake
                  recipient={recipient}
                  shouldReduceMotion={shouldReduceMotion}
                  shouldAnimate={shouldAnimate}
                />
              </section>
              <ScrapbookDivider variant="garland" shouldAnimate={shouldAnimate} />
            </>
          ) : null}

          {/* SECTION 6: Heart collage finale + heart shower + partner-only "I love you" */}
          <section aria-labelledby="collage-heading" className="relative space-y-5 pb-4">
            <div className="text-center">
              <p className="font-script text-2xl text-[#b8324f]">Every piece of us</p>
              <h2
                id="collage-heading"
                className="font-display text-3xl font-semibold text-[#3b2428] sm:text-4xl"
              >
                All in one heart
              </h2>
            </div>

            {safePhotos.length > 0 ? (
              <HeartPhotoCollage
                photos={safePhotos}
                isPartner={isPartner}
                shouldReduceMotion={shouldReduceMotion}
                shouldAnimate={shouldAnimate}
                onOpenFull={(i) => setLightboxIndex(i)}
              />
            ) : null}

            <div className="relative mx-auto max-w-sm -rotate-[1.1deg] rounded-sm border border-[#e7cbd0] bg-[#fffaf5] px-6 py-6 text-center shadow-[0_10px_26px_rgba(59,36,40,0.09)]">
              <WashiTape variant="rose" className="absolute -top-2.5 left-8 -rotate-6" />
              <RoseClusterSvg size={48} className="mx-auto mb-1 opacity-85" />
              <p className="mt-1 font-script text-3xl leading-snug text-[#3b2428]">{finalReveal}</p>
              {sender ? (
                <p className="mt-3 text-xs font-medium uppercase tracking-[0.18em] text-[#b8324f]">
                  — {sender}
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e7cbd0] bg-[#fffaf5] px-4 py-2 text-xs font-medium text-[#3b2428] hover:bg-[#f8dde3]/60"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Replay from start
              </button>

              {!isEmbedded ? (
                <Link
                  href="/create"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#b8324f] px-5 py-2 text-xs font-semibold text-[#fffaf5] hover:opacity-90"
                >
                  Make one for someone
                </Link>
              ) : null}
            </div>
          </section>

          <footer className="flex items-center justify-center gap-3 pb-4 text-center text-[11px] text-[#7a585e]">
            <span>Made with Momently</span>
            {footerAction}
          </footer>
        </main>
      )}

      {lightboxIndex !== null && safePhotos[lightboxIndex] ? (
        <PhotoLightbox
          photos={safePhotos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={navigateLightbox}
        />
      ) : null}
    </div>
  );
}
