'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { OCCASIONS } from '@/lib/constants';
import {
  HeartDouble,
  HeartSketch,
  HeartSolid,
  RibbonBowSvg,
  RosePetalSvg,
  useInViewport,
} from '@/components/templates/blush/BlushArt';

const OCCASION_LABELS = new Map(OCCASIONS.map((o) => [o.id, o.label]));
const HOLD_DURATION_MS = 2000;

const TONE_CONFIG = {
  partner: {
    whisper: 'Psst… someone who adores you made something',
    subline: 'Every little moment with you is my favorite.',
    scrollHint: 'scroll for your surprise',
    sealBg: 'radial-gradient(circle at 35% 32%, #cf4766 0%, #9b223d 100%)',
    burstColors: ['#b8324f', '#e88aa0', '#f3b7c5', '#d96b85', '#f7dce3'],
    accentText: '#b8324f',
  },
  friend: {
    whisper: 'Psst… someone made you something fun',
    subline: 'Here’s to the laughs, chaos, and best memories.',
    scrollHint: 'scroll for your surprise',
    sealBg: 'radial-gradient(circle at 35% 32%, #e86b58 0%, #b83b36 100%)',
    burstColors: ['#f05d4e', '#f4b942', '#2a9d8f', '#e88aa0', '#b8324f'],
    accentText: '#c44536',
  },
  family: {
    whisper: 'Psst… someone made you something special',
    subline: 'So grateful for every day and memory we share.',
    scrollHint: 'scroll for your surprise',
    sealBg: 'radial-gradient(circle at 35% 32%, #c98549 0%, #8f4f28 100%)',
    burstColors: ['#d9a05b', '#e898a8', '#c96f7b', '#f2cfa0', '#b85c6b'],
    accentText: '#9a5832',
  },
};

function getOccasionGreeting(occasion) {
  switch (occasion) {
    case 'birthday':
      return 'Happy Birthday!';
    case 'anniversary':
      return 'Happy Anniversary!';
    case 'valentines_day':
      return "Happy Valentine's!";
    case 'wedding':
      return 'Best Wishes Always!';
    case 'proposal':
      return 'My Whole Heart';
    case 'onam':
      return 'Happy Onam!';
    case 'vishu':
      return 'Happy Vishu!';
    case 'eid':
      return 'Eid Mubarak!';
    case 'christmas':
      return 'Merry Christmas!';
    default: {
      const label = OCCASION_LABELS.get(occasion);
      return label ? `Happy ${label}!` : 'Just For You!';
    }
  }
}

const WISH_BURST_PARTICLES = [
  { dx: -140, dy: -120, rot: -140, kind: 'heart', size: 17 },
  { dx: -110, dy: -175, rot: 90, kind: 'pill', size: 14 },
  { dx: -68, dy: -195, rot: -60, kind: 'double', size: 16 },
  { dx: -22, dy: -210, rot: 45, kind: 'petal', size: 15 },
  { dx: 24, dy: -205, rot: -45, kind: 'heart', size: 16 },
  { dx: 74, dy: -190, rot: 110, kind: 'pill', size: 14 },
  { dx: 118, dy: -168, rot: -85, kind: 'sketch', size: 17 },
  { dx: 144, dy: -116, rot: 130, kind: 'heart', size: 16 },
  { dx: -156, dy: -38, rot: -100, kind: 'dot', size: 10 },
  { dx: 156, dy: -42, rot: 100, kind: 'dot', size: 10 },
  { dx: -128, dy: 34, rot: 70, kind: 'petal', size: 15 },
  { dx: 128, dy: 36, rot: -70, kind: 'petal', size: 15 },
  { dx: -84, dy: 82, rot: -120, kind: 'heart', size: 14 },
  { dx: 84, dy: 86, rot: 120, kind: 'pill', size: 13 },
  { dx: -44, dy: -135, rot: 35, kind: 'dot', size: 9 },
  { dx: 48, dy: -138, rot: -35, kind: 'dot', size: 9 },
];

/**
 * Full-screen wobbling envelope cover with a 2-second press-and-hold heart wax seal,
 * circular SVG progress ring, growing shake, Enter/Space support, and normal-tap fallback.
 */
export function BlushOpeningCover({
  recipient,
  recipientType = 'partner',
  isEmbedded = false,
  onOpen,
}) {
  const shouldReduceMotion = useReducedMotion();
  const coverRef = useRef(null);
  const inView = useInViewport(coverRef);

  const tone = TONE_CONFIG[recipientType] || TONE_CONFIG.partner;

  const [holdProgress, setHoldProgress] = useState(0); // 0..1
  const [holding, setHolding] = useState(false);

  const rafRef = useRef(null);
  const startTimeRef = useRef(null);
  const triggeredRef = useRef(false);

  const stopHold = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    startTimeRef.current = null;
    setHolding(false);

    if (triggeredRef.current) return;
    setHoldProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const beginHoldProgress = useCallback(() => {
    if (triggeredRef.current || startTimeRef.current) return;

    setHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now) => {
      if (!startTimeRef.current) return;
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(next);

      if (next >= 1) {
        triggeredRef.current = true;
        setHolding(false);
        rafRef.current = null;
        startTimeRef.current = null;
        onOpen();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [onOpen]);

  function startHold(event) {
    event.stopPropagation();
    if (triggeredRef.current) return;
    if (event.button !== undefined && event.button !== 0) return;
    beginHoldProgress();
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat || triggeredRef.current) return;
      beginHoldProgress();
    }
  }

  function handleKeyUp(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      stopHold();
    }
  }

  // Ring math
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - holdProgress);

  // Growing shake intensity while holding (GPU transform only)
  const shakeAmount = holding && !shouldReduceMotion ? 2 + holdProgress * 7 : 0;

  return (
    <main
      ref={coverRef}
      className={`relative z-10 flex flex-col items-center justify-center px-5 text-center ${
        isEmbedded ? 'min-h-[580px] py-8' : 'min-h-dvh py-10'
      }`}
    >
      <p
        className="font-script text-xl sm:text-2xl"
        style={{ color: tone.accentText }}
      >
        {tone.whisper}
      </p>

      <h1
        className={`mt-1 font-script font-semibold leading-none text-[#3b2428] ${
          isEmbedded ? 'text-5xl' : 'text-6xl sm:text-7xl'
        }`}
      >
        To {recipient}
      </h1>

      {/* Large wobbling envelope — NO plain card wrapper */}
      <motion.div
        animate={
          shouldReduceMotion || !inView
            ? { rotate: 0, x: 0, y: 0 }
            : holding
              ? {
                  rotate: [-shakeAmount * 0.45, shakeAmount * 0.45, -shakeAmount * 0.35, 0],
                  x: [-shakeAmount * 0.6, shakeAmount * 0.6, -shakeAmount * 0.4, 0],
                  y: [0, -shakeAmount * 0.25, 0],
                }
              : {
                  rotate: [-1.4, 1.4, -1.4],
                  y: [0, -4, 0],
                }
        }
        transition={
          holding
            ? { duration: 0.14, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
        }
        className="relative mt-9 w-full max-w-[320px] sm:mt-11 sm:max-w-[375px]"
      >
        {/* Subtle satin ribbon bow crowning envelope */}
        <RibbonBowSvg
          size={isEmbedded ? 68 : 82}
          color={recipientType === 'friend' ? '#f05d4e' : recipientType === 'family' ? '#d9a05b' : '#d96b85'}
          className="absolute -top-7 left-1/2 z-20 -translate-x-1/2"
        />

        {/* Handmade envelope SVG surface */}
        <div
          className="relative aspect-[16/10.5] w-full overflow-hidden rounded-xl border-2 border-[#e3c3ca] shadow-[0_24px_55px_rgba(59,36,40,0.16)]"
          style={{
            background:
              recipientType === 'friend'
                ? 'linear-gradient(155deg, #fffaf2 0%, #fce8e1 100%)'
                : recipientType === 'family'
                  ? 'linear-gradient(155deg, #fffbf4 0%, #f5e6d3 100%)'
                  : 'linear-gradient(155deg, #fffaf6 0%, #f8dee4 100%)',
          }}
        >
          <svg viewBox="0 0 360 236" className="absolute inset-0 h-full w-full" aria-hidden="true">
            {/* Soft back triangles */}
            <path d="M0 236 L180 120 L360 236 Z" fill="#fffaf5" fillOpacity="0.6" />
            <path
              d="M0 236 L138 118 M360 236 L222 118"
              stroke="#dfb9c3"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Top folded flap */}
            <path
              d="M0 0 L180 132 L360 0 Z"
              fill="#f7dce3"
              fillOpacity="0.72"
              stroke="#dfb9c3"
              strokeWidth="1.6"
            />
            {/* Stitched trim along flap */}
            <path
              d="M18 10 L180 120 L342 10"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.7"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          </svg>

          {/* Interactive heart wax seal with 2s SVG progress ring */}
          <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onPointerDown={startHold}
              onPointerUp={(e) => {
                e.stopPropagation();
                stopHold();
              }}
              onPointerLeave={(e) => {
                e.stopPropagation();
                stopHold();
              }}
              onPointerCancel={(e) => {
                e.stopPropagation();
                stopHold();
              }}
              onKeyDown={handleKeyDown}
              onKeyUp={handleKeyUp}
              aria-label={`Press and hold for 2 seconds to open ${recipient}'s surprise`}
              className="relative flex h-24 w-24 touch-none select-none items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b8324f]"
            >
              {/* Progress ring */}
              <svg
                width="98"
                height="98"
                viewBox="0 0 98 98"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -rotate-90"
              >
                <circle
                  cx="49"
                  cy="49"
                  r={radius}
                  fill="none"
                  stroke={tone.accentText}
                  strokeOpacity="0.18"
                  strokeWidth="4.5"
                />
                <circle
                  cx="49"
                  cy="49"
                  r={radius}
                  fill="none"
                  stroke={tone.accentText}
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>

              {/* Sculpted wax seal */}
              <motion.span
                animate={
                  holding
                    ? { scale: 0.92 + holdProgress * 0.14 }
                    : shouldReduceMotion
                      ? { scale: 1 }
                      : { scale: [1, 1.05, 1] }
                }
                transition={
                  holding
                    ? { duration: 0.08 }
                    : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                }
                className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-[#fff0e8]/55 shadow-xl"
                style={{ background: tone.sealBg }}
              >
                <HeartSolid size={28} fill="#fff5ef" />
              </motion.span>
            </button>
          </div>
        </div>
      </motion.div>

      <p className="mt-7 font-script text-2xl text-[#3b2428]">
        {holding ? 'Keep holding…' : 'Press and hold the seal'}
      </p>
      <p className="mt-0.5 text-[11px] text-[#7a585e]">
        {holding ? 'Almost open!' : 'Hold for 2 seconds to unseal'}
      </p>
    </main>
  );
}

/**
 * Full-screen wish burst revealed right after unsealing the envelope:
 * - Occasion greeting drops in letter by letter
 * - Recipient name draws itself large in handwritten font
 * - One uncropped Polaroid pops in
 * - Confetti & hearts burst
 * - Handwritten "scroll for your surprise" with gentle bouncing arrow
 */
export function BlushWishHero({
  occasion,
  recipient,
  recipientType = 'partner',
  heroPhoto = null,
  isEmbedded = false,
  onOpenPhoto,
}) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef(null);
  const inView = useInViewport(ref);

  const tone = TONE_CONFIG[recipientType] || TONE_CONFIG.partner;
  const greeting = useMemo(() => getOccasionGreeting(occasion), [occasion]);
  const letters = useMemo(() => Array.from(greeting), [greeting]);

  const [photoRatio, setPhotoRatio] = useState(
    heroPhoto?.width && heroPhoto?.height ? heroPhoto.width / heroPhoto.height : 1
  );

  return (
    <section
      ref={ref}
      className={`relative flex flex-col items-center justify-center px-4 text-center ${
        isEmbedded ? 'min-h-[540px] py-6' : 'min-h-dvh py-10'
      }`}
    >
      {/* Celebratory confetti & heart burst */}
      {!shouldReduceMotion ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[38%] z-0"
        >
          {WISH_BURST_PARTICLES.map((p, idx) => {
            const color = tone.burstColors[idx % tone.burstColors.length];
            return (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                animate={{
                  x: p.dx,
                  y: p.dy,
                  scale: [0.3, 1.1, 0.9],
                  opacity: [1, 1, 0],
                  rotate: p.rot,
                }}
                transition={{
                  duration: 1.55,
                  delay: 0.05 + (idx % 4) * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                {p.kind === 'heart' ? (
                  <HeartSolid size={p.size} fill={color} />
                ) : p.kind === 'double' ? (
                  <HeartDouble size={p.size} fill={color} />
                ) : p.kind === 'sketch' ? (
                  <HeartSketch size={p.size} stroke={color} />
                ) : p.kind === 'petal' ? (
                  <RosePetalSvg size={p.size} color={color} />
                ) : p.kind === 'pill' ? (
                  <span
                    className="block h-2 w-4 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                ) : (
                  <span
                    className="block rounded-full"
                    style={{ width: p.size, height: p.size, backgroundColor: color }}
                  />
                )}
              </motion.span>
            );
          })}
        </div>
      ) : null}

      <div className="relative z-10 flex w-full max-w-md flex-col items-center">
        {/* Letter-by-letter dropping occasion greeting */}
        <p
          aria-label={greeting}
          className={`flex flex-wrap justify-center font-display font-semibold tracking-tight ${
            isEmbedded ? 'text-2xl' : 'text-3xl sm:text-4xl'
          }`}
          style={{ color: tone.accentText }}
        >
          {letters.map((char, idx) =>
            shouldReduceMotion ? (
              <span key={idx} aria-hidden="true">
                {char === ' ' ? '\u00A0' : char}
              </span>
            ) : (
              <motion.span
                key={idx}
                aria-hidden="true"
                initial={{ y: -26, opacity: 0, rotate: idx % 2 === 0 ? -8 : 8 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                transition={{
                  duration: 0.42,
                  delay: idx * 0.035,
                  type: 'spring',
                  stiffness: 240,
                  damping: 16,
                }}
                className="inline-block"
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            )
          )}
        </p>

        {/* Handwritten recipient name drawing in */}
        <motion.h1
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={
            shouldReduceMotion ? { duration: 0.01 } : { delay: 0.35, duration: 0.65, ease: [0.22, 1, 0.36, 1] }
          }
          className={`mt-1 font-script font-semibold leading-[0.95] text-[#3b2428] ${
            isEmbedded ? 'text-5xl' : 'text-6xl sm:text-7xl'
          }`}
        >
          {recipient}
        </motion.h1>

        {/* Drawing SVG heart-loop underline */}
        <svg viewBox="0 0 260 22" fill="none" className="mt-1 h-5 w-48 sm:w-56" aria-hidden="true">
          <motion.path
            d="M4 13 C 54 4, 118 19, 178 9 C 190 7, 198 11, 194 16 C 190 20, 182 15, 186 9 C 192 2, 224 10, 256 6"
            stroke={tone.accentText}
            strokeWidth="2.3"
            strokeLinecap="round"
            initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={
              shouldReduceMotion ? { duration: 0.01 } : { delay: 0.52, duration: 0.95, ease: 'easeOut' }
            }
          />
        </svg>

        <motion.p
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.68, duration: 0.5 }}
          className="mt-2 max-w-xs text-xs leading-relaxed text-[#7a585e] sm:text-sm"
        >
          {tone.subline}
        </motion.p>

        {/* Single Polaroid photo popping in (natural aspect ratio, never cropped!) */}
        {heroPhoto ? (
          <motion.button
            type="button"
            onClick={() => onOpenPhoto?.(0)}
            aria-label="View featured memory photo full size"
            initial={
              shouldReduceMotion
                ? { opacity: 1, scale: 1, rotate: -2 }
                : { opacity: 0, scale: 0.72, y: 24, rotate: -9 }
            }
            animate={{ opacity: 1, scale: 1, y: 0, rotate: -2 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.01 }
                : { delay: 0.55, type: 'spring', stiffness: 160, damping: 14 }
            }
            className={`relative mt-6 rounded-[3px] border border-[#e7cbd0] bg-[#fffdf9] p-2 pb-4 shadow-[0_18px_38px_rgba(59,36,40,0.14)] focus-visible:outline-2 focus-visible:outline-[#b8324f] ${
              photoRatio < 0.92
                ? isEmbedded
                  ? 'w-[58%] max-w-[190px]'
                  : 'w-[68%] max-w-[235px]'
                : isEmbedded
                  ? 'w-[78%] max-w-[240px]'
                  : 'w-[84%] max-w-[290px]'
            }`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 block h-4 w-16 -translate-x-1/2 -rotate-2 rounded-[2px] opacity-85 shadow-xs"
              style={{
                background:
                  'repeating-linear-gradient(45deg, rgba(244,193,205,0.85) 0px, rgba(244,193,205,0.85) 5px, rgba(255,244,246,0.85) 5px, rgba(255,244,246,0.85) 10px)',
              }}
            />
            <div
              className="w-full overflow-hidden rounded-[2px] bg-[#f6e5e0]"
              style={{ aspectRatio: `${photoRatio}` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroPhoto.previewUrl}
                alt={heroPhoto.caption || `Featured photo for ${recipient}`}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                    setPhotoRatio(img.naturalWidth / img.naturalHeight);
                  }
                }}
                className="block h-full w-full"
              />
            </div>
          </motion.button>
        ) : null}

        {/* Handwritten "scroll for your surprise" with gentle bouncing arrow */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.95, duration: 0.5 }}
          className="mt-7 flex flex-col items-center"
        >
          <p className="font-script text-2xl" style={{ color: tone.accentText }}>
            {tone.scrollHint}
          </p>
          <motion.svg
            width="24"
            height="28"
            viewBox="0 0 24 28"
            fill="none"
            aria-hidden="true"
            animate={
              shouldReduceMotion || !inView ? { y: 0 } : { y: [0, 7, 0] }
            }
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            className="mt-0.5"
          >
            <path
              d="M12 3 V23 M5 16 L12 23 L19 16"
              stroke={tone.accentText}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
        </motion.div>
      </div>
    </section>
  );
}
