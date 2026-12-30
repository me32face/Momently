'use client';

import { motion, useReducedMotion } from 'framer-motion';

const STAR_COORDS = [
  { x: 6, y: 8, s: 2.2, d: 0 },
  { x: 14, y: 20, s: 1.6, d: 0.7 },
  { x: 23, y: 11, s: 2.8, d: 1.3 },
  { x: 31, y: 26, s: 1.5, d: 0.4 },
  { x: 42, y: 7, s: 2.1, d: 1.8 },
  { x: 51, y: 18, s: 1.8, d: 0.2 },
  { x: 62, y: 9, s: 2.5, d: 1.1 },
  { x: 71, y: 23, s: 1.7, d: 1.5 },
  { x: 79, y: 12, s: 2.9, d: 0.6 },
  { x: 88, y: 19, s: 1.9, d: 1.9 },
  { x: 94, y: 7, s: 2.1, d: 0.9 },
  { x: 10, y: 36, s: 1.7, d: 1.4 },
  { x: 27, y: 40, s: 2.2, d: 0.5 },
  { x: 47, y: 33, s: 1.6, d: 1.2 },
  { x: 67, y: 38, s: 2.3, d: 0.3 },
  { x: 84, y: 35, s: 1.8, d: 1.6 },
  { x: 18, y: 48, s: 1.5, d: 0.8 },
  { x: 58, y: 46, s: 1.9, d: 1.7 },
  { x: 76, y: 49, s: 1.5, d: 0.1 },
  { x: 92, y: 44, s: 2.2, d: 1.0 },
];

const GRAIN_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'>
    <filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/></filter>
    <rect width='100%' height='100%' filter='url(#n)' opacity='0.5'/>
  </svg>`
)}`;

const LIT_WINDOWS = [
  // Mid-layer building windows
  { x: 38, y: 112, w: 5, h: 6 },
  { x: 47, y: 112, w: 5, h: 6 },
  { x: 47, y: 124, w: 5, h: 6 },
  { x: 96, y: 92, w: 5, h: 7 },
  { x: 106, y: 104, w: 5, h: 7 },
  { x: 96, y: 116, w: 5, h: 7 },
  { x: 158, y: 106, w: 6, h: 7 },
  { x: 170, y: 118, w: 6, h: 7 },
  { x: 222, y: 84, w: 5, h: 7 },
  { x: 233, y: 96, w: 5, h: 7 },
  { x: 222, y: 110, w: 5, h: 7 },
  { x: 288, y: 104, w: 6, h: 6 },
  { x: 299, y: 116, w: 6, h: 6 },
  { x: 344, y: 96, w: 5, h: 7 },
  { x: 354, y: 110, w: 5, h: 7 },
  { x: 416, y: 88, w: 6, h: 7 },
  { x: 428, y: 102, w: 6, h: 7 },
  { x: 416, y: 118, w: 6, h: 7 },
  { x: 486, y: 108, w: 5, h: 7 },
  { x: 496, y: 120, w: 5, h: 7 },
  { x: 544, y: 94, w: 6, h: 7 },
  { x: 556, y: 108, w: 6, h: 7 },
];

/**
 * Shared atmospheric sky layer with twinkling/streaking stars, drifting clouds,
 * subtle film grain, recipient-specific ambient art, and a layered city-and-palm silhouette.
 */
export function CinemaSkyBackground({
  look,
  animate = true,
  rewinding = false,
  variant = 'cover',
}) {
  const shouldReduceMotion = useReducedMotion();
  const run = animate && !shouldReduceMotion;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle film grain */}
      <div
        className="absolute inset-0 z-30 opacity-[0.045] mix-blend-overlay"
        style={{ backgroundImage: `url("${GRAIN_SVG}")` }}
      />

      {/* Twinkling starfield (streaks smoothly while rewinding) */}
      <div className="absolute inset-0 z-0">
        {STAR_COORDS.map((star, idx) => (
          <motion.span
            key={idx}
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: rewinding ? Math.max(star.s * 6, 14) : star.s,
              height: star.s,
              backgroundColor: idx % 5 === 0 ? look.accent : '#ffffff',
              boxShadow: `0 0 ${star.s * 3}px ${idx % 5 === 0 ? look.accent : 'rgba(255,255,255,0.85)'}`,
              transformOrigin: 'center center',
            }}
            animate={
              rewinding && !shouldReduceMotion
                ? {
                    x: [0, 38, -28],
                    opacity: [0.6, 1, 0.45],
                    rotate: -18,
                  }
                : run
                  ? { opacity: [0.35, 1, 0.35], scale: [0.9, 1.25, 0.9] }
                  : { opacity: 0.7 }
            }
            transition={
              rewinding
                ? { duration: 0.45, repeat: Infinity, ease: 'linear' }
                : { duration: 2.6 + (idx % 4) * 0.55, delay: star.d, repeat: Infinity, ease: 'easeInOut' }
            }
            className="absolute rounded-full will-change-transform"
          />
        ))}
      </div>

      {/* Soft drifting cloud bands */}
      <motion.div
        animate={run ? { x: ['-4%', '5%', '-4%'] } : { x: 0 }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-x-[-10%] bottom-[16%] z-0 h-32 rounded-full opacity-25 blur-3xl will-change-transform"
        style={{ background: `radial-gradient(ellipse at center, ${look.accent} 0%, transparent 72%)` }}
      />
      <motion.div
        animate={run ? { x: ['5%', '-5%', '5%'] } : { x: 0 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-x-[-10%] top-[24%] z-0 h-28 rounded-full opacity-15 blur-3xl will-change-transform"
        style={{ background: `radial-gradient(ellipse at center, ${look.accentStrong} 0%, transparent 70%)` }}
      />

      {/* Recipient atmosphere: petals (partner), confetti (friend), hanging lamps (family) */}
      {look.ambientMode === 'lamps' ? (
        <div className="absolute inset-x-0 top-0 z-10 h-36 overflow-hidden">
          {[
            { left: '8%', cord: 30, size: 28, delay: 0 },
            { left: '26%', cord: 48, size: 22, delay: 0.5 },
            { left: '74%', cord: 42, size: 24, delay: 0.9 },
            { left: '91%', cord: 28, size: 30, delay: 0.2 },
          ].map((lamp, idx) => (
            <motion.div
              key={idx}
              style={{ left: lamp.left, transformOrigin: 'top center' }}
              animate={run ? { rotate: [-3.5, 3.5, -3.5] } : { rotate: 0 }}
              transition={{ duration: 3.8 + idx * 0.4, delay: lamp.delay, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center"
            >
              <span className="block w-[1.5px] bg-[#f0c46c]/65" style={{ height: lamp.cord }} />
              <svg width={lamp.size} height={lamp.size * 1.25} viewBox="0 0 36 46" fill="none">
                <circle cx="18" cy="24" r="17" fill="#f0c46c" opacity="0.22" />
                <rect x="11" y="4" width="14" height="5" rx="2" fill="#f0c46c" />
                <path
                  d="M11 9 H25 L29 22 C29 31 24 36 18 36 C12 36 7 31 7 22 Z"
                  fill="#fce2a6"
                  stroke="#f0c46c"
                  strokeWidth="1.8"
                />
                <path d="M18 16 C22 21 21 28 18 29 C15 28 14 21 18 16 Z" fill="#d98026" />
                <rect x="14" y="36" width="8" height="4" rx="1.5" fill="#f0c46c" />
              </svg>
            </motion.div>
          ))}
        </div>
      ) : null}

      {look.ambientMode === 'petals' && variant === 'cover' ? (
        <div className="absolute inset-0 z-10 overflow-hidden">
          {[
            { left: '10%', delay: 0, dur: 11, s: 12 },
            { left: '28%', delay: 2.6, dur: 13, s: 10 },
            { left: '72%', delay: 1.4, dur: 12, s: 11 },
            { left: '89%', delay: 3.8, dur: 10.5, s: 13 },
          ].map((p, i) => (
            <motion.svg
              key={i}
              width={p.s}
              height={p.s}
              viewBox="0 0 18 18"
              style={{ left: p.left, top: 0 }}
              animate={
                run
                  ? {
                      y: ['-5vh', '104vh'],
                      x: [0, i % 2 === 0 ? 18 : -18, 0],
                      rotate: [0, 180, 360],
                      opacity: [0, 0.72, 0.6, 0],
                    }
                  : { y: '20vh', opacity: 0.3 }
              }
              transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'linear' }}
              className="absolute will-change-transform"
            >
              <path d="M9 1 C14 5, 16 11, 9 17 C2 11, 4 5, 9 1 Z" fill={look.petalColor} />
            </motion.svg>
          ))}
        </div>
      ) : null}

      {look.ambientMode === 'confetti' && variant === 'cover' ? (
        <div className="absolute inset-0 z-10 overflow-hidden">
          {[
            { left: '8%', c: '#ff4fa3', delay: 0, dur: 9.5 },
            { left: '22%', c: '#ffe047', delay: 1.8, dur: 11 },
            { left: '78%', c: '#3cf2ff', delay: 0.9, dur: 10 },
            { left: '91%', c: '#ff4fa3', delay: 3.1, dur: 10.5 },
          ].map((c, i) => (
            <motion.span
              key={i}
              style={{ left: c.left, top: 0, backgroundColor: c.c }}
              animate={
                run
                  ? {
                      y: ['-5vh', '104vh'],
                      rotate: [0, 220, 440],
                      opacity: [0, 0.85, 0.75, 0],
                    }
                  : { y: '18vh', opacity: 0.4 }
              }
              transition={{ duration: c.dur, delay: c.delay, repeat: Infinity, ease: 'linear' }}
              className={`absolute will-change-transform ${
                i % 2 === 0 ? 'h-2.5 w-5 rounded-full' : 'h-2.5 w-2.5 rounded-[2px]'
              }`}
            />
          ))}
        </div>
      ) : null}

      {/* Layered city + Kerala-inspired palm silhouette with glowing windows */}
      <div className="absolute inset-x-0 bottom-0 z-10">
        <svg
          viewBox="0 0 600 175"
          preserveAspectRatio="xMidYMax slice"
          className="block h-36 w-full sm:h-44"
          fill="none"
        >
          {/* Back distant hills & towers */}
          <path
            d="M0 132 L45 124 L45 96 L82 96 L82 126 L128 118 L128 84 L168 84 L168 122 L212 118 L212 72 L252 72 L252 120 L294 110 L294 94 L334 94 L334 122 L386 112 L386 78 L442 78 L442 120 L494 112 L494 90 L534 90 L534 118 L600 112 L600 175 L0 175 Z"
            fill={look.silBack}
          />

          {/* Mid skyline */}
          <path
            d="M0 144 L28 144 L28 104 L64 104 L64 136 L88 136 L88 86 L122 86 L122 140 L148 140 L148 100 L186 100 L186 138 L214 138 L214 78 L248 78 L248 142 L278 142 L278 96 L316 96 L316 144 L336 144 L336 88 L372 88 L372 140 L406 140 L406 82 L448 82 L448 142 L478 142 L478 102 L512 102 L512 140 L536 140 L536 88 L574 88 L574 138 L600 138 L600 175 L0 175 Z"
            fill={look.silMid}
          />

          {/* Glowing lit apartment windows */}
          {LIT_WINDOWS.map((win, idx) => (
            <motion.rect
              key={idx}
              x={win.x}
              y={win.y}
              width={win.w}
              height={win.h}
              rx="1"
              fill={look.windowColor}
              animate={
                run && idx % 3 === 0
                  ? { opacity: [0.45, 0.98, 0.55] }
                  : { opacity: 0.72 }
              }
              transition={{ duration: 3.2 + (idx % 4) * 0.6, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}

          {/* Foreground ridge */}
          <path
            d="M0 156 Q150 144 300 158 T600 150 L600 175 L0 175 Z"
            fill={look.silFront}
          />

          {/* Left swaying palm silhouette */}
          <g>
            <path d="M52 175 Q46 128 32 90" stroke={look.silFront} strokeWidth="9" strokeLinecap="round" />
            <path d="M32 90 Q8 72 -8 82" stroke={look.silFront} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M32 90 Q6 88 -4 108" stroke={look.silFront} strokeWidth="5" strokeLinecap="round" />
            <path d="M32 90 Q24 60 12 50" stroke={look.silFront} strokeWidth="5" strokeLinecap="round" />
            <path d="M32 90 Q52 62 72 62" stroke={look.silFront} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M32 90 Q62 82 78 100" stroke={look.silFront} strokeWidth="5" strokeLinecap="round" />
          </g>

          {/* Right swaying palm silhouette */}
          <g>
            <path d="M556 175 Q558 134 568 96" stroke={look.silFront} strokeWidth="9" strokeLinecap="round" />
            <path d="M568 96 Q542 74 522 84" stroke={look.silFront} strokeWidth="5.5" strokeLinecap="round" />
            <path d="M568 96 Q538 92 528 112" stroke={look.silFront} strokeWidth="5" strokeLinecap="round" />
            <path d="M568 96 Q558 64 548 54" stroke={look.silFront} strokeWidth="5" strokeLinecap="round" />
            <path d="M568 96 Q586 68 608 72" stroke={look.silFront} strokeWidth="5.5" strokeLinecap="round" />
          </g>
        </svg>
      </div>
    </div>
  );
}