'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';

// Strictly edge-positioned so petals never drift across the center of faces or text.
const EDGE_PETALS = [
  { id: 'p1', left: '4%', size: 16, delay: 0, duration: 9.5, rotate: -25, driftX: 10 },
  { id: 'p2', left: '12%', size: 12, delay: 2.2, duration: 11, rotate: 20, driftX: -8 },
  { id: 'p3', left: '84%', size: 15, delay: 1.1, duration: 10, rotate: 35, driftX: -12 },
  { id: 'p4', left: '91%', size: 12, delay: 3.6, duration: 12, rotate: -30, driftX: 8 },
  { id: 'p5', left: '7%', size: 11, delay: 5.0, duration: 10.5, rotate: 15, driftX: 12 },
  { id: 'p6', left: '88%', size: 17, delay: 4.1, duration: 9.8, rotate: -18, driftX: -10 },
];

const SHOWER_PETALS = [
  { id: 's1', left: '8%', delay: 0.0, dur: 2.2, rot: 140, size: 15 },
  { id: 's2', left: '16%', delay: 0.15, dur: 2.5, rot: -120, size: 13 },
  { id: 's3', left: '25%', delay: 0.08, dur: 2.1, rot: 160, size: 12 },
  { id: 's4', left: '75%', delay: 0.12, dur: 2.4, rot: -150, size: 13 },
  { id: 's5', left: '84%', delay: 0.03, dur: 2.2, rot: 130, size: 16 },
  { id: 's6', left: '91%', delay: 0.2, dur: 2.6, rot: -110, size: 12 },
  { id: 's7', left: '5%', delay: 0.25, dur: 2.3, rot: 100, size: 14 },
  { id: 's8', left: '94%', delay: 0.18, dur: 2.5, rot: -135, size: 14 },
];

function PetalSvg({ size = 14, color = '#e898a8' }) {
  return (
    <svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 20 25"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10 1C15 5 19 11 17 18C15.5 22.5 12 24 10 24C8 24 4.5 22.5 3 18C1 11 5 5 10 1Z"
        fill={color}
        fillOpacity="0.55"
      />
      <path
        d="M10 4C12.5 8 13.5 13 11 20"
        stroke="#fbf2ee"
        strokeOpacity="0.28"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Original minimalist corner botanical flourish for Rose Romance.
 */
export function RoseCornerFlourish({ position = 'top-left' }) {
  const transform =
    position === 'top-right'
      ? 'scaleX(-1)'
      : position === 'bottom-left'
        ? 'scaleY(-1)'
        : position === 'bottom-right'
          ? 'scale(-1, -1)'
          : 'none';

  return (
    <svg
      width="84"
      height="84"
      viewBox="0 0 84 84"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute z-0 opacity-35 ${
        position === 'top-left'
          ? 'left-0 top-0'
          : position === 'top-right'
            ? 'right-0 top-0'
            : position === 'bottom-left'
              ? 'bottom-0 left-0'
              : 'bottom-0 right-0'
      }`}
      style={{ transform }}
    >
      <path
        d="M8 8 C 24 10, 38 18, 52 8 M8 8 C 10 24, 18 38, 8 52"
        stroke="var(--theme-accent, #e898a8)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle
        cx="14"
        cy="14"
        r="5"
        stroke="var(--theme-accent, #e898a8)"
        strokeWidth="1.1"
        fill="var(--theme-accent-soft, #4f2231)"
        fillOpacity="0.5"
      />
      <path
        d="M22 14 C 28 10, 34 12, 32 18 C 26 20, 22 17, 22 14 Z"
        fill="var(--theme-accent, #e898a8)"
        fillOpacity="0.26"
      />
      <path
        d="M14 22 C 10 28, 12 34, 18 32 C 20 26, 17 22, 14 22 Z"
        fill="var(--theme-accent, #e898a8)"
        fillOpacity="0.26"
      />
    </svg>
  );
}

/**
 * Calm background effect layer.
 * - Sits strictly behind content (`pointer-events-none z-0`).
 * - Intensity: 'full' (opening/finale) vs 'calm' (letter/photos).
 * - Pauses when the tab is hidden; static when prefers-reduced-motion is enabled.
 */
export function BackgroundEffects({
  effect = 'candle-glow',
  intensity = 'full', // 'full' | 'calm'
  motifSet = 'none',
}) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();

  const shouldAnimate = isVisible && !shouldReduceMotion;
  const isRoseMotif = motifSet === 'rose-botanical';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {/* Ambient radial glow */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'var(--theme-bg-layer, radial-gradient(circle at 50% 24%, rgba(217,164,95,0.22) 0%, rgba(18,15,13,0) 62%))',
          opacity: intensity === 'calm' ? 0.5 : 1,
        }}
      />

      {/* Corner botanical accents on rich full-screen moments */}
      {isRoseMotif && intensity === 'full' ? (
        <>
          <RoseCornerFlourish position="top-left" />
          <RoseCornerFlourish position="top-right" />
          <RoseCornerFlourish position="bottom-left" />
          <RoseCornerFlourish position="bottom-right" />
        </>
      ) : null}

      {/* Floating edge-only SVG petals */}
      {effect === 'floating-petals' ? (
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: intensity === 'calm' ? 0.28 : 0.9 }}
        >
          {EDGE_PETALS.map((petal, idx) => {
            // Keep even fewer petals during calm letter/photo reading
            if (intensity === 'calm' && idx > 3) return null;

            return shouldAnimate ? (
              <motion.span
                key={`${petal.id}-${intensity}`}
                initial={{ y: '-12%', x: 0, rotate: petal.rotate, opacity: 0 }}
                animate={{
                  y: '112%',
                  x: [0, petal.driftX, -petal.driftX * 0.6, 0],
                  rotate: [petal.rotate, petal.rotate + 60, petal.rotate + 120],
                  opacity: [0, 0.85, 0.75, 0],
                }}
                transition={{
                  duration: intensity === 'calm' ? petal.duration * 1.35 : petal.duration,
                  delay: petal.delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
                style={{ left: petal.left, top: 0 }}
                className="absolute will-change-transform"
              >
                <PetalSvg size={petal.size} color="var(--theme-accent, #e898a8)" />
              </motion.span>
            ) : (
              <span
                key={`static-${petal.id}`}
                style={{
                  left: petal.left,
                  top: `${16 + idx * 14}%`,
                  transform: `rotate(${petal.rotate}deg)`,
                  opacity: 0.35,
                }}
                className="absolute"
              >
                <PetalSvg size={petal.size} color="var(--theme-accent, #e898a8)" />
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/**
 * Brief one-shot edge petal shower triggered when the rose blooms after blowing out the candle.
 */
export function PetalShower({ active }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();

  if (!active || shouldReduceMotion || !isVisible) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {SHOWER_PETALS.map((petal) => (
        <motion.span
          key={petal.id}
          initial={{ y: '-10%', opacity: 0, rotate: 0 }}
          animate={{ y: '105%', opacity: [0, 0.95, 0.8, 0], rotate: petal.rot }}
          transition={{
            duration: petal.dur,
            delay: petal.delay,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ left: petal.left, top: 0 }}
          className="absolute will-change-transform"
        >
          <PetalSvg size={petal.size} color="var(--theme-accent, #e898a8)" />
        </motion.span>
      ))}
    </div>
  );
}
