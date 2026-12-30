'use client';

import { motion, useReducedMotion } from 'framer-motion';

const HEART_RING_POINTS = [
  { x: 0, y: -22 },
  { x: 16, y: -32 },
  { x: 34, y: -24 },
  { x: 36, y: -4 },
  { x: 22, y: 14 },
  { x: 0, y: 30 },
  { x: -22, y: 14 },
  { x: -36, y: -4 },
  { x: -34, y: -24 },
  { x: -16, y: -32 },
];

const SPARK_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

/**
 * Ambient top decoration tailored to each Year Rewind recipient look.
 * Pauses automatically when off-screen/hidden; static under reduced motion.
 */
export function YearRewindTopArt({ look, animate }) {
  if (look.id === 'family') {
    const lamps = [
      { left: '12%', cord: 34, size: 30, delay: 0 },
      { left: '34%', cord: 52, size: 24, delay: 0.4 },
      { left: '66%', cord: 46, size: 26, delay: 0.8 },
      { left: '86%', cord: 28, size: 32, delay: 0.2 },
    ];
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-36 overflow-hidden">
        {lamps.map((lamp, idx) => (
          <motion.div
            key={idx}
            style={{ left: lamp.left, transformOrigin: 'top center' }}
            animate={animate ? { rotate: [-3, 3, -3] } : { rotate: 0 }}
            transition={{ duration: 3.6 + idx * 0.4, delay: lamp.delay, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
          >
            <span className="block w-[2px] bg-[#f0c874]/60" style={{ height: lamp.cord }} />
            <svg width={lamp.size} height={lamp.size * 1.25} viewBox="0 0 36 46" fill="none">
              <circle cx="18" cy="24" r="16" fill="#f0c874" opacity="0.16" />
              <rect x="11" y="4" width="14" height="5" rx="2" fill="#f0c874" />
              <path
                d="M11 9 H25 L29 22 C29 31 24 36 18 36 C12 36 7 31 7 22 Z"
                fill="#fae1a8"
                stroke="#f0c874"
                strokeWidth="2"
              />
              <path d="M18 16 C22 21 21 28 18 29 C15 28 14 21 18 16 Z" fill="#e08e36" />
              <rect x="14" y="36" width="8" height="4" rx="1.5" fill="#f0c874" />
            </svg>
          </motion.div>
        ))}
      </div>
    );
  }

  if (look.id === 'friend') {
    const bits = [
      { left: '10%', top: '16%', c: '#38f2d8', r: 18 },
      { left: '24%', top: '8%', c: '#ffe24f', r: -24 },
      { left: '74%', top: '10%', c: '#ff5ca8', r: 30 },
      { left: '88%', top: '20%', c: '#9b8cff', r: -14 },
      { left: '18%', top: '30%', c: '#ff5ca8', r: 42 },
      { left: '82%', top: '34%', c: '#38f2d8', r: -30 },
    ];
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden">
        {bits.map((b, i) => (
          <motion.span
            key={i}
            animate={animate ? { y: [0, 12, 0], rotate: [b.r, b.r + 36, b.r], opacity: [0.55, 1, 0.55] } : { opacity: 0.7 }}
            transition={{ duration: 3 + (i % 3) * 0.5, delay: i * 0.25, repeat: Infinity, ease: 'easeInOut' }}
            style={{ left: b.left, top: b.top, backgroundColor: b.c }}
            className={`absolute will-change-transform ${i % 2 === 0 ? 'h-2.5 w-6 rounded-full' : 'h-3 w-3 rounded-[2px]'}`}
          />
        ))}
      </div>
    );
  }

  // Partner: soft floating rose-gold sparkles
  const stars = [
    { left: '14%', top: '14%', s: 12 },
    { left: '84%', top: '16%', s: 14 },
    { left: '24%', top: '28%', s: 9 },
    { left: '76%', top: '30%', s: 10 },
  ];
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-40 overflow-hidden">
      {stars.map((st, idx) => (
        <motion.svg
          key={idx}
          width={st.s}
          height={st.s}
          viewBox="0 0 24 24"
          style={{ left: st.left, top: st.top }}
          animate={animate ? { scale: [0.75, 1.2, 0.75], opacity: [0.35, 0.95, 0.35] } : { opacity: 0.6 }}
          transition={{ duration: 2.6 + idx * 0.35, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute"
        >
          <path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill={look.accent} />
        </motion.svg>
      ))}
    </div>
  );
}

/**
 * Ambient rising soft sparks/confetti strictly along outer screen edges.
 */
export function YearRewindAmbient({ look, animate, embedded = false }) {
  const shouldReduceMotion = useReducedMotion();
  if (shouldReduceMotion || !animate) return null;

  const specs = [
    { left: '4%', c: look.fireworkColors[0], dur: 7.5, delay: 0 },
    { left: '8%', c: look.fireworkColors[1], dur: 8.5, delay: 2.2 },
    { left: '92%', c: look.fireworkColors[2], dur: 8, delay: 1.1 },
    { left: '95%', c: look.fireworkColors[3], dur: 9, delay: 3.4 },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inset-0 z-0 overflow-hidden ${embedded ? 'absolute' : 'fixed'}`}
    >
      {specs.map((s, i) => (
        <motion.span
          key={i}
          initial={{ y: '104vh', opacity: 0 }}
          animate={{ y: '-8vh', opacity: [0, 0.8, 0.7, 0] }}
          transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, ease: 'linear' }}
          style={{ left: s.left, backgroundColor: s.c }}
          className={`absolute will-change-transform ${
            look.id === 'friend' ? 'h-2.5 w-2.5 rounded-[2px]' : 'h-2 w-2 rounded-full'
          }`}
        />
      ))}
    </div>
  );
}

/**
 * One-shot firework burst tailored to each look:
 * - partner: heart-shaped rose-gold fireworks
 * - friend: vibrant neon confetti bursts
 * - family: soft warm-gold lamp sparks
 */
export function FireworkBurst({ look, active, originClass = 'left-1/2 top-1/2', burstKey = 0 }) {
  const shouldReduceMotion = useReducedMotion();
  if (!active || shouldReduceMotion) return null;

  if (look.id === 'partner') {
    return (
      <div key={burstKey} aria-hidden="true" className={`pointer-events-none absolute z-20 ${originClass}`}>
        {HEART_RING_POINTS.map((pt, i) => (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
            animate={{
              x: pt.x * 2.4,
              y: pt.y * 2.4,
              scale: [0.3, 1.35, 0.6],
              opacity: [1, 1, 0],
            }}
            transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
            style={{ backgroundColor: look.fireworkColors[i % look.fireworkColors.length] }}
            className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_0_10px_rgba(236,192,201,0.9)] will-change-transform"
          />
        ))}
      </div>
    );
  }

  return (
    <div key={burstKey} aria-hidden="true" className={`pointer-events-none absolute z-20 ${originClass}`}>
      {SPARK_ANGLES.map((angle, i) => {
        const rad = (angle * Math.PI) / 180;
        const dist = look.id === 'friend' ? 92 : 76;
        const dx = Math.cos(rad) * dist;
        const dy = Math.sin(rad) * dist;
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, scale: 0.25, opacity: 1, rotate: angle }}
            animate={{
              x: dx,
              y: dy,
              scale: [0.3, 1.25, 0.5],
              opacity: [1, 1, 0],
              rotate: angle + (look.id === 'friend' ? 120 : 0),
            }}
            transition={{ duration: look.id === 'friend' ? 1.0 : 1.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ backgroundColor: look.fireworkColors[i % look.fireworkColors.length] }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 will-change-transform ${
              look.id === 'friend'
                ? 'h-2.5 w-4 rounded-[2px]'
                : 'h-2.5 w-2.5 rounded-full shadow-[0_0_12px_rgba(240,200,116,0.9)]'
            }`}
          />
        );
      })}
    </div>
  );
}