'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';

/**
 * Lightweight IntersectionObserver hook so off-screen looping animations pause
 * automatically to save battery on budget phones.
 */
export function useInViewport(ref, { rootMargin = '120px' } = {}) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const obs = new IntersectionObserver(
      (entries) => {
        setVisible(entries.some((e) => e.isIntersecting));
      },
      { rootMargin, threshold: 0.01 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [ref, rootMargin]);

  return visible;
}

/**
 * Detects compact mobile viewports so we cap particle counts gently on phones.
 */
export function useIsCompactScreen() {
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setCompact(mq.matches);
    const t = window.setTimeout(update, 0);
    mq.addEventListener?.('change', update);
    return () => {
      window.clearTimeout(t);
      mq.removeEventListener?.('change', update);
    };
  }, []);

  return compact;
}

// ---------------------------------------------------------------------------
// Original multi-style SVG hearts, roses, ribbons, and bows
// ---------------------------------------------------------------------------

export function HeartSolid({ size = 16, fill = '#d96b85', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} className={className} aria-hidden="true">
      <path d="M12 21.1C11.6 20.8 3.2 14.5 3.2 8.7C3.2 5.7 5.5 3.4 8.3 3.4C10 3.4 11.4 4.3 12 5.6C12.6 4.3 14 3.4 15.7 3.4C18.5 3.4 20.8 5.7 20.8 8.7C20.8 14.5 12.4 20.8 12 21.1Z" />
    </svg>
  );
}

export function HeartSketch({ size = 18, stroke = '#b8324f', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" className={className} aria-hidden="true">
      <path
        d="M13 22.5C12.4 22 3.8 15.6 3.8 9.6C3.8 6.4 6.2 4 9.2 4C11 4 12.4 5 13 6.3C13.6 5 15 4 16.8 4C19.8 4 22.2 6.4 22.2 9.6C22.2 15.6 13.6 22 13 22.5Z"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13 19.6C12.5 19.2 6.2 14.2 6.2 9.8C6.2 7.8 7.6 6.4 9.4 6.4C10.8 6.4 12 7.3 12.6 8.3"
        stroke={stroke}
        strokeWidth="0.9"
        strokeDasharray="2 2.4"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HeartDouble({ size = 18, fill = '#e898a8', className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 20.6C11.6 20.3 3.4 14.2 3.4 8.6C3.4 5.8 5.6 3.6 8.4 3.6C10.1 3.6 11.4 4.4 12 5.6C12.6 4.4 13.9 3.6 15.6 3.6C18.4 3.6 20.6 5.8 20.6 8.6C20.6 14.2 12.4 20.3 12 20.6Z"
        fill={fill}
        fillOpacity="0.48"
      />
      <path
        d="M12 16.8C11.7 16.6 6.8 12.9 6.8 9.4C6.8 7.7 8.1 6.4 9.7 6.4C10.7 6.4 11.5 6.9 12 7.7C12.5 6.9 13.3 6.4 14.3 6.4C15.9 6.4 17.2 7.7 17.2 9.4C17.2 12.9 12.3 16.6 12 16.8Z"
        fill="#b8324f"
        fillOpacity="0.68"
      />
    </svg>
  );
}

export function RosePetalSvg({ size = 14, color = '#eea6b7' }) {
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 20 25" fill="none" aria-hidden="true">
      <path
        d="M10 1C15.2 5.2 18.4 11.2 16.7 17.8C15.2 22 12.2 23.6 10 23.6C7.8 23.6 4.8 22 3.3 17.8C1.6 11.2 4.8 5.2 10 1Z"
        fill={color}
        fillOpacity="0.72"
      />
      <path
        d="M10 4.5C12.4 9 12.8 14 10.6 20"
        stroke="#fffaf5"
        strokeWidth="0.9"
        strokeOpacity="0.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Original layered SVG rosebud cluster for decorative scrapbook corners.
 */
export function RoseClusterSvg({ size = 76, className = '', flip = false }) {
  return (
    <svg
      width={size}
      height={size * 0.85}
      viewBox="0 0 96 82"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      {/* Leaves */}
      <path d="M44 48 C 20 42, 8 54, 16 68 C 30 68, 40 60, 44 48 Z" fill="#89a18c" fillOpacity="0.42" stroke="#6d8670" strokeWidth="1" />
      <path d="M52 50 C 74 44, 86 58, 78 72 C 64 70, 56 60, 52 50 Z" fill="#7a917d" fillOpacity="0.38" stroke="#6d8670" strokeWidth="1" />
      <path d="M48 48 C 40 66, 26 76, 18 78" stroke="#6d8670" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />

      {/* Main layered rose */}
      <g transform="translate(48, 36)">
        <circle r="22" fill="#f3c1cd" fillOpacity="0.72" />
        <path d="M0 -18 C 12 -18, 19 -8, 16 4 C 14 14, 4 19, -6 16 C -16 14, -20 4, -16 -6 C -13 -15, -6 -18, 0 -18 Z" fill="#e894a8" fillOpacity="0.78" />
        <path d="M0 -12 C 9 -12, 13 -4, 10 4 C 8 10, 0 13, -6 10 C -12 7, -13 -2, -8 -8 C -5 -11, -2 -12, 0 -12 Z" fill="#cf5e79" fillOpacity="0.75" />
        <path d="M-4 -4 C 2 -9, 9 -4, 6 2 C 3 7, -5 6, -5 0 C -5 -2, -4.5 -3.5, -4 -4 Z" fill="#b8324f" fillOpacity="0.78" />
        <circle cx="0" cy="-1" r="2.6" fill="#fff3e2" fillOpacity="0.85" />
      </g>

      {/* Side small rosebud */}
      <g transform="translate(24, 24) rotate(-24)">
        <ellipse rx="10" ry="12" fill="#f1b4c3" fillOpacity="0.8" />
        <path d="M-5 -6 C 0 -12, 7 -8, 5 1 C 3 6, -4 6, -5 1 Z" fill="#c94b69" fillOpacity="0.7" />
      </g>
    </svg>
  );
}

/**
 * Original satin ribbon bow ornament.
 */
export function RibbonBowSvg({ size = 84, color = '#d96b85', className = '' }) {
  return (
    <svg
      width={size}
      height={size * 0.56}
      viewBox="0 0 100 56"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      {/* Tails */}
      <path d="M44 30 C 34 38, 22 44, 16 52 L 26 49 L 29 54 C 35 45, 42 36, 48 31 Z" fill={color} fillOpacity="0.72" />
      <path d="M56 30 C 66 38, 78 44, 84 52 L 74 49 L 71 54 C 65 45, 58 36, 52 31 Z" fill={color} fillOpacity="0.72" />
      {/* Left & right loops */}
      <path d="M47 26 C 36 8, 12 6, 12 22 C 12 36, 36 36, 47 28 Z" fill={color} fillOpacity="0.84" stroke="#b8324f" strokeWidth="1" strokeOpacity="0.45" />
      <path d="M53 26 C 64 8, 88 6, 88 22 C 88 36, 64 36, 53 28 Z" fill={color} fillOpacity="0.84" stroke="#b8324f" strokeWidth="1" strokeOpacity="0.45" />
      {/* Inner loop highlights */}
      <path d="M42 26 C 32 16, 20 17, 20 23 C 20 28, 32 29, 42 27" stroke="#fff6f2" strokeWidth="1.2" strokeOpacity="0.55" strokeLinecap="round" />
      <path d="M58 26 C 68 16, 80 17, 80 23 C 80 28, 68 29, 58 27" stroke="#fff6f2" strokeWidth="1.2" strokeOpacity="0.55" strokeLinecap="round" />
      {/* Center knot */}
      <rect x="44" y="20" width="12" height="12" rx="5" fill="#b8324f" />
    </svg>
  );
}

/**
 * Three-layer falling hearts & rose petals.
 * - Far (tiny, slow, soft opacity), Mid (medium, gentle sway), Near (larger, brisker edge glide).
 * - Strictly positioned along outer left/right lanes so text & faces stay crystal clear.
 * - Automatically caps particle count on phones, pauses when tab hidden, static under reduced motion.
 */
const LAYER_PARTICLES = [
  // FAR layer — small, soft, slow
  { id: 'f1', layer: 'far', kind: 'petal', left: '4%', size: 10, delay: 0, dur: 18, sway: 10, rot: -20, op: 0.34, mobile: true },
  { id: 'f2', layer: 'far', kind: 'sketch', left: '12%', size: 11, delay: 5.5, dur: 19, sway: -8, rot: 14, op: 0.30, mobile: false },
  { id: 'f3', layer: 'far', kind: 'petal', left: '86%', size: 10, delay: 2.3, dur: 17.5, sway: -9, rot: 22, op: 0.34, mobile: true },
  { id: 'f4', layer: 'far', kind: 'heart', left: '93%', size: 9, delay: 7.2, dur: 20, sway: 8, rot: -15, op: 0.32, mobile: false },
  { id: 'f5', layer: 'far', kind: 'heart', left: '8%', size: 9, delay: 9.8, dur: 19, sway: 9, rot: 12, op: 0.30, mobile: false },

  // MID layer — clear tint, varied speed
  { id: 'm1', layer: 'mid', kind: 'double', left: '3%', size: 16, delay: 1.2, dur: 12.5, sway: 14, rot: -18, op: 0.54, mobile: true },
  { id: 'm2', layer: 'mid', kind: 'petal', left: '9%', size: 14, delay: 4.8, dur: 13.5, sway: -12, rot: 25, op: 0.52, mobile: true },
  { id: 'm3', layer: 'mid', kind: 'sketch', left: '89%', size: 16, delay: 0.8, dur: 12, sway: -14, rot: 16, op: 0.50, mobile: true },
  { id: 'm4', layer: 'mid', kind: 'petal', left: '94%', size: 14, delay: 6.1, dur: 13, sway: 11, rot: -24, op: 0.54, mobile: false },
  { id: 'm5', layer: 'mid', kind: 'heart', left: '84%', size: 12, delay: 8.6, dur: 12.8, sway: -10, rot: -12, op: 0.48, mobile: false },

  // NEAR layer — larger, crisp accent, faster edge drift
  { id: 'n1', layer: 'near', kind: 'petal', left: '2%', size: 20, delay: 2.0, dur: 9.2, sway: 16, rot: -28, op: 0.66, mobile: true },
  { id: 'n2', layer: 'near', kind: 'heart', left: '92%', size: 18, delay: 4.2, dur: 9.6, sway: -15, rot: 20, op: 0.62, mobile: true },
  { id: 'n3', layer: 'near', kind: 'double', left: '6%', size: 18, delay: 6.8, dur: 10, sway: -13, rot: 15, op: 0.58, mobile: false },
  { id: 'n4', layer: 'near', kind: 'petal', left: '95%', size: 19, delay: 1.5, dur: 9.4, sway: 12, rot: -18, op: 0.64, mobile: true },
];

function renderAmbientShape(item) {
  if (item.kind === 'petal') {
    const color =
      item.layer === 'near' ? '#df7f96' : item.layer === 'mid' ? '#eb9eb1' : '#f3c1cd';
    return <RosePetalSvg size={item.size} color={color} />;
  }
  if (item.kind === 'sketch') {
    return <HeartSketch size={item.size} stroke="#b8324f" />;
  }
  if (item.kind === 'double') {
    return <HeartDouble size={item.size} fill="#ea9caf" />;
  }
  const fill = item.layer === 'near' ? '#c84b6a' : '#e0899f';
  return <HeartSolid size={item.size} fill={fill} />;
}

export function ThreeLayerAmbient({ embedded = false }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const isCompact = useIsCompactScreen();

  const shouldAnimate = isVisible && !shouldReduceMotion;
  const particles = isCompact
    ? LAYER_PARTICLES.filter((p) => p.mobile)
    : LAYER_PARTICLES;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none z-0 overflow-hidden ${
        embedded ? 'absolute inset-0' : 'fixed inset-0'
      }`}
    >
      {particles.map((item, idx) =>
        shouldAnimate ? (
          <motion.span
            key={item.id}
            initial={{ y: '-10vh', x: 0, rotate: item.rot, opacity: 0 }}
            animate={{
              y: '110vh',
              x: [0, item.sway, -item.sway * 0.65, 0],
              rotate: [item.rot, item.rot + 50, item.rot + 110],
              opacity: [0, item.op, item.op * 0.9, 0],
            }}
            transition={{
              duration: item.dur,
              delay: item.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: item.left, top: 0 }}
            className="absolute will-change-transform"
          >
            {renderAmbientShape(item)}
          </motion.span>
        ) : (
          <span
            key={`static-${item.id}`}
            style={{
              left: item.left,
              top: `${8 + (idx * 13) % 86}%`,
              transform: `rotate(${item.rot}deg)`,
              opacity: item.op * 0.72,
            }}
            className="absolute"
          >
            {renderAmbientShape(item)}
          </span>
        )
      )}
    </div>
  );
}

/**
 * Celebratory heart shower triggered at the heart collage finale.
 */
const SHOWER_ITEMS = [
  { left: '6%', delay: 0, dur: 2.8, rot: -80, size: 15, kind: 'heart' },
  { left: '13%', delay: 0.18, dur: 3.1, rot: 95, size: 13, kind: 'petal' },
  { left: '22%', delay: 0.08, dur: 2.7, rot: 120, size: 14, kind: 'double' },
  { left: '78%', delay: 0.1, dur: 2.9, rot: -110, size: 15, kind: 'heart' },
  { left: '86%', delay: 0.22, dur: 3.2, rot: 85, size: 14, kind: 'petal' },
  { left: '93%', delay: 0.05, dur: 2.6, rot: -95, size: 16, kind: 'sketch' },
  { left: '4%', delay: 0.34, dur: 3.0, rot: 70, size: 13, kind: 'double' },
  { left: '95%', delay: 0.3, dur: 2.8, rot: -70, size: 13, kind: 'heart' },
];

export function FinaleHeartShower({ active }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();

  if (!active || shouldReduceMotion || !isVisible) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-8 bottom-0 z-0 overflow-hidden">
      {SHOWER_ITEMS.map((item, idx) => (
        <motion.span
          key={idx}
          initial={{ y: '-8%', opacity: 0, rotate: 0 }}
          animate={{ y: '105%', opacity: [0, 0.9, 0.7, 0], rotate: item.rot }}
          transition={{ duration: item.dur, delay: item.delay, ease: [0.22, 1, 0.36, 1] }}
          style={{ left: item.left, top: 0 }}
          className="absolute will-change-transform"
        >
          {renderAmbientShape({ ...item, layer: 'near' })}
        </motion.span>
      ))}
    </div>
  );
}
