'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useIsCompactScreen } from '@/components/templates/blush/BlushArt';

export const PARTY_COLORS = {
  cream: '#FFF6E9',
  plum: '#251B2E',
  coral: '#FF6B57',
  marigold: '#FFC23C',
  teal: '#1FB5A8',
  pink: '#FFC9D6',
};

export const LETTER_COLORS = [
  PARTY_COLORS.coral,
  PARTY_COLORS.marigold,
  PARTY_COLORS.teal,
  PARTY_COLORS.pink,
];

export const STICKER_CARD_STYLE = {
  border: `3px solid ${PARTY_COLORS.plum}`,
  boxShadow: `5px 5px 0 ${PARTY_COLORS.plum}`,
};

export function StarSticker({ size = 48, fill = PARTY_COLORS.marigold, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 4 L39.8 22.5 L60 24.4 L44.6 37.6 L49.4 57.5 L32 46.8 L14.6 57.5 L19.4 37.6 L4 24.4 L24.2 22.5 Z"
        fill={fill}
        stroke={PARTY_COLORS.plum}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="26" cy="30" r="2.2" fill={PARTY_COLORS.plum} />
      <circle cx="38" cy="30" r="2.2" fill={PARTY_COLORS.plum} />
      <path d="M27 36 Q32 40 37 36" stroke={PARTY_COLORS.plum} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function SmileySticker({ size = 50, fill = PARTY_COLORS.pink, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill={fill} stroke={PARTY_COLORS.plum} strokeWidth="3.5" />
      <path d="M20 26 Q24 21 28 26" stroke={PARTY_COLORS.plum} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d="M36 26 Q40 21 44 26" stroke={PARTY_COLORS.plum} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <path d="M19 36 Q32 50 45 36" stroke={PARTY_COLORS.plum} strokeWidth="3.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function LightningSticker({ size = 46, fill = PARTY_COLORS.marigold, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M34 4 L10 34 H26 L20 60 L46 28 H30 L34 4 Z"
        fill={fill}
        stroke={PARTY_COLORS.plum}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WowBurstSticker({ size = 68, fill = PARTY_COLORS.coral, className = '' }) {
  return (
    <svg width={size} height={size * 0.78} viewBox="0 0 92 72" fill="none" className={className} aria-hidden="true">
      <path
        d="M46 4 L55 17 L72 9 L69 25 L88 26 L75 38 L86 52 L67 51 L65 68 L50 57 L36 68 L31 52 L11 56 L19 40 L4 30 L22 25 L17 9 L35 17 Z"
        fill={fill}
        stroke={PARTY_COLORS.plum}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <text
        x="46"
        y="42"
        textAnchor="middle"
        fill={PARTY_COLORS.cream}
        stroke={PARTY_COLORS.plum}
        strokeWidth="1.2"
        fontWeight="700"
        fontSize="16"
        fontFamily="var(--font-fredoka), sans-serif"
      >
        WOW!
      </text>
    </svg>
  );
}

export function PartyHatSticker({ size = 56, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 68 68" fill="none" className={className} aria-hidden="true">
      <path
        d="M34 10 L56 54 H12 Z"
        fill={PARTY_COLORS.coral}
        stroke={PARTY_COLORS.plum}
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path d="M25 28 L43 28 M19 41 L49 41" stroke={PARTY_COLORS.marigold} strokeWidth="5" />
      <path
        d="M34 10 L56 54 H12 Z"
        fill="none"
        stroke={PARTY_COLORS.plum}
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <circle cx="34" cy="9" r="6" fill={PARTY_COLORS.teal} stroke={PARTY_COLORS.plum} strokeWidth="3" />
      <ellipse cx="34" cy="54" rx="23" ry="6" fill={PARTY_COLORS.marigold} stroke={PARTY_COLORS.plum} strokeWidth="3" />
    </svg>
  );
}

export function WavyEdge({ topColor, bottomColor, flip = false }) {
  return (
    <div
      aria-hidden="true"
      className="relative -my-px w-full overflow-hidden leading-none"
      style={{ backgroundColor: topColor }}
    >
      <svg
        viewBox="0 0 1200 48"
        preserveAspectRatio="none"
        className={`block h-8 w-full sm:h-11 ${flip ? 'scale-x-[-1]' : ''}`}
      >
        <path
          d="M0 24 C 150 48, 300 0, 450 24 C 600 48, 750 0, 900 24 C 1050 48, 1150 12, 1200 20 L1200 48 L0 48 Z"
          fill={bottomColor}
        />
        <path
          d="M0 24 C 150 48, 300 0, 450 24 C 600 48, 750 0, 900 24 C 1050 48, 1150 12, 1200 20"
          fill="none"
          stroke={PARTY_COLORS.plum}
          strokeWidth="3"
        />
      </svg>
    </div>
  );
}

export function WashiTapeStrip({ color = PARTY_COLORS.pink, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block h-4 w-16 rounded-[2px] border-2 border-[#251B2E]/80 ${className}`}
      style={{
        backgroundColor: color,
        backgroundImage:
          'repeating-linear-gradient(45deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 4px, transparent 4px, transparent 8px)',
      }}
    />
  );
}

const EDGE_CONFETTI = [
  { id: 'c1', left: '2%', color: PARTY_COLORS.coral, shape: 'pill', delay: 0, dur: 11, rot: 20, mobile: true },
  { id: 'c2', left: '6%', color: PARTY_COLORS.teal, shape: 'dot', delay: 2.5, dur: 12.5, rot: -15, mobile: true },
  { id: 'c3', left: '91%', color: PARTY_COLORS.marigold, shape: 'pill', delay: 1.2, dur: 10.5, rot: -30, mobile: true },
  { id: 'c4', left: '95%', color: PARTY_COLORS.pink, shape: 'square', delay: 3.8, dur: 12, rot: 45, mobile: true },
  { id: 'c5', left: '4%', color: PARTY_COLORS.marigold, shape: 'square', delay: 5.4, dur: 13, rot: 12, mobile: false },
  { id: 'c6', left: '93%', color: PARTY_COLORS.coral, shape: 'dot', delay: 6.2, dur: 11.5, rot: -20, mobile: false },
];

/**
 * Light ambient confetti strictly along screen edges (never over text or faces).
 * Capped on mobile, paused when tab hidden, static under reduced motion.
 */
export function EdgeConfettiLayer({ embedded = false }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const isCompact = useIsCompactScreen();

  if (shouldReduceMotion) return null;

  const pieces = isCompact ? EDGE_CONFETTI.filter((p) => p.mobile) : EDGE_CONFETTI;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inset-0 z-0 overflow-hidden ${embedded ? 'absolute' : 'fixed'}`}
    >
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: '-6vh', rotate: p.rot, opacity: 0 }}
          animate={
            isVisible
              ? {
                  y: '108vh',
                  rotate: [p.rot, p.rot + 120, p.rot + 240],
                  opacity: [0, 0.9, 0.8, 0],
                }
              : { opacity: 0.25 }
          }
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'linear' }}
          style={{
            left: p.left,
            top: 0,
            backgroundColor: p.color,
            border: `2px solid ${PARTY_COLORS.plum}`,
          }}
          className={`absolute will-change-transform ${
            p.shape === 'dot'
              ? 'h-3 w-3 rounded-full'
              : p.shape === 'square'
                ? 'h-3 w-3 rounded-[2px]'
                : 'h-2.5 w-5 rounded-full'
          }`}
        />
      ))}
    </div>
  );
}

/**
 * Reusable one-shot confetti + paper burst for Gift, Cake, and Ending moments.
 */
const BURST_SPECS = [
  { dx: -110, dy: -120, rot: -180, color: PARTY_COLORS.coral, kind: 'pill' },
  { dx: -75, dy: -165, rot: 140, color: PARTY_COLORS.marigold, kind: 'dot' },
  { dx: -30, dy: -185, rot: -90, color: PARTY_COLORS.teal, kind: 'square' },
  { dx: 18, dy: -190, rot: 110, color: PARTY_COLORS.pink, kind: 'pill' },
  { dx: 68, dy: -168, rot: -150, color: PARTY_COLORS.coral, kind: 'dot' },
  { dx: 112, dy: -124, rot: 170, color: PARTY_COLORS.marigold, kind: 'square' },
  { dx: -135, dy: -45, rot: -120, color: PARTY_COLORS.pink, kind: 'square' },
  { dx: 135, dy: -48, rot: 120, color: PARTY_COLORS.teal, kind: 'pill' },
  { dx: -95, dy: 28, rot: 90, color: PARTY_COLORS.marigold, kind: 'dot' },
  { dx: 95, dy: 30, rot: -90, color: PARTY_COLORS.coral, kind: 'square' },
  { dx: -52, dy: -98, rot: 75, color: PARTY_COLORS.teal, kind: 'pill' },
  { dx: 54, dy: -96, rot: -75, color: PARTY_COLORS.pink, kind: 'dot' },
];

export function BurstConfetti({ active, originClass = 'left-1/2 top-1/2' }) {
  const shouldReduceMotion = useReducedMotion();
  if (!active || shouldReduceMotion) return null;

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute z-30 ${originClass}`}>
      {BURST_SPECS.map((b, idx) => (
        <motion.span
          key={idx}
          initial={{ x: 0, y: 0, scale: 0.3, opacity: 1, rotate: 0 }}
          animate={{
            x: b.dx,
            y: b.dy,
            scale: [0.4, 1.15, 0.9],
            opacity: [1, 1, 0],
            rotate: b.rot,
          }}
          transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
          style={{
            backgroundColor: b.color,
            border: `2px solid ${PARTY_COLORS.plum}`,
          }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 will-change-transform ${
            b.kind === 'dot'
              ? 'h-3.5 w-3.5 rounded-full'
              : b.kind === 'square'
                ? 'h-3.5 w-3.5 rounded-[2px]'
                : 'h-2.5 w-5 rounded-full'
          }`}
        />
      ))}
    </div>
  );
}
