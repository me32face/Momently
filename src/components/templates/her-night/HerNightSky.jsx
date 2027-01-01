'use client';

import { motion, useReducedMotion } from 'framer-motion';

const FAR_STARS = [
  { x: 6, y: 12, s: 1.5, d: 0.2 },
  { x: 18, y: 24, s: 1.3, d: 1.4 },
  { x: 29, y: 8, s: 1.6, d: 0.8 },
  { x: 41, y: 19, s: 1.2, d: 2.1 },
  { x: 54, y: 11, s: 1.5, d: 0.5 },
  { x: 66, y: 27, s: 1.3, d: 1.7 },
  { x: 78, y: 9, s: 1.6, d: 1.1 },
  { x: 91, y: 22, s: 1.4, d: 0.3 },
  { x: 12, y: 46, s: 1.2, d: 1.9 },
  { x: 35, y: 52, s: 1.4, d: 0.6 },
  { x: 62, y: 48, s: 1.2, d: 2.3 },
  { x: 86, y: 42, s: 1.5, d: 1.2 },
];

const NEAR_STARS = [
  { x: 14, y: 15, s: 2.6, d: 0.4 },
  { x: 37, y: 31, s: 2.3, d: 1.5 },
  { x: 58, y: 16, s: 2.8, d: 0.9 },
  { x: 81, y: 29, s: 2.4, d: 2.0 },
  { x: 24, y: 60, s: 2.2, d: 1.1 },
  { x: 73, y: 58, s: 2.5, d: 0.6 },
  { x: 48, y: 38, s: 2.0, d: 1.8 },
];

/**
 * Full-screen quiet plum -> violet -> warm rose horizon sky with two depth layers
 * of twinkling stars. Transitions softly from locked darkness to lit night,
 * and supports a 1-second blackout during Scene 9 candle blow-out.
 */
export function HerNightSky({ lit = false, blackout = false, animate = true, embedded = false }) {
  const shouldReduceMotion = useReducedMotion();
  const twinkle = animate && !shouldReduceMotion;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${embedded ? 'absolute' : 'fixed'} inset-0 z-0 overflow-hidden`}
    >
      {/* Base deep locked night */}
      <div className="absolute inset-0 bg-[#0b0514]" />

      {/* Lit plum -> violet -> warm rose horizon sky */}
      <motion.div
        animate={{ opacity: blackout ? 0.04 : lit ? 1 : 0.16 }}
        transition={{ duration: blackout ? 0.45 : shouldReduceMotion ? 0.35 : 1.8, ease: 'easeInOut' }}
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #160a26 0%, #2b1444 46%, #3d1d5c 72%, #7a3b5e 100%)',
        }}
      />

      {/* Soft warm rose horizon mist */}
      <motion.div
        animate={{ opacity: blackout ? 0 : lit ? 0.48 : 0.08 }}
        transition={{ duration: 1.6, ease: 'easeInOut' }}
        className="absolute inset-x-[-15%] bottom-[-12%] h-[42vh] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(229,143,168,0.48) 0%, rgba(122,59,94,0.22) 48%, transparent 78%)',
        }}
      />

      {/* Depth layer 1: far twinkling stars */}
      <motion.div
        animate={{ opacity: blackout ? 0.08 : lit ? 0.85 : 0.22 }}
        transition={{ duration: 1.5 }}
        className="absolute inset-0"
      >
        {FAR_STARS.map((star, idx) => (
          <motion.span
            key={idx}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.s,
              height: star.s,
            }}
            animate={twinkle ? { opacity: [0.28, 0.9, 0.28] } : { opacity: 0.55 }}
            transition={{
              duration: 3.4 + (idx % 3) * 0.8,
              delay: star.d,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-[#fbf6f1] will-change-transform"
          />
        ))}
      </motion.div>

      {/* Depth layer 2: nearer glowing stars */}
      <motion.div
        animate={{ opacity: blackout ? 0.04 : lit ? 1 : 0.14 }}
        transition={{ duration: 1.5 }}
        className="absolute inset-0"
      >
        {NEAR_STARS.map((star, idx) => (
          <motion.span
            key={idx}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.s,
              height: star.s,
              backgroundColor: idx % 2 === 0 ? '#fbf6f1' : '#e9c98c',
              boxShadow: `0 0 ${star.s * 3.5}px ${idx % 2 === 0 ? 'rgba(251,246,241,0.85)' : 'rgba(233,201,140,0.85)'}`,
            }}
            animate={
              twinkle
                ? { opacity: [0.45, 1, 0.45], scale: [0.85, 1.2, 0.85] }
                : { opacity: 0.78 }
            }
            transition={{
              duration: 2.8 + (idx % 4) * 0.6,
              delay: star.d,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full will-change-transform"
          />
        ))}
      </motion.div>
    </div>
  );
}