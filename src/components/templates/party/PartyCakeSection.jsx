'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';
import {
  BurstConfetti,
  PARTY_COLORS,
  SmileySticker,
  StarSticker,
  STICKER_CARD_STYLE,
} from '@/components/templates/party/PartyStickers';

const CANDLE_POSITIONS = [74, 114, 154, 194, 234];
const CANDLE_COLORS = [
  PARTY_COLORS.coral,
  PARTY_COLORS.teal,
  PARTY_COLORS.pink,
  PARTY_COLORS.cream,
  PARTY_COLORS.coral,
];

/**
 * Section 5: Marigold background with an illustrated three-layer cake, drips, sprinkles,
 * and 5 flickering candles. Tapping the cake or "Blow them out" extinguishes flames one by one,
 * rises smoke curls, rains confetti, and reveals finalRevealText.
 */
export function PartyCakeSection({ finalRevealText }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const sectionRef = useRef(null);
  const inView = useInViewport(sectionRef);
  const runAmbient = isVisible && inView && !shouldReduceMotion;

  const [blownCount, setBlownCount] = useState(0);
  const [blowing, setBlowing] = useState(false);
  const [showReveal, setShowReveal] = useState(false);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const allOut = blownCount >= CANDLE_POSITIONS.length;

  function handleBlowOut() {
    if (blowing || allOut) return;

    if (shouldReduceMotion) {
      setBlownCount(CANDLE_POSITIONS.length);
      setShowReveal(true);
      return;
    }

    setBlowing(true);
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    CANDLE_POSITIONS.forEach((_, idx) => {
      const t = window.setTimeout(() => {
        setBlownCount(idx + 1);
      }, idx * 170);
      timersRef.current.push(t);
    });

    const revealTimer = window.setTimeout(() => {
      setShowReveal(true);
      setBlowing(false);
    }, CANDLE_POSITIONS.length * 170 + 180);
    timersRef.current.push(revealTimer);
  }

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden px-4 py-16 text-center"
      style={{ backgroundColor: PARTY_COLORS.marigold, color: PARTY_COLORS.plum }}
    >
      <StarSticker
        size={46}
        fill={PARTY_COLORS.teal}
        className="pointer-events-none absolute left-3 top-8 -rotate-12"
      />
      <SmileySticker
        size={44}
        fill={PARTY_COLORS.pink}
        className="pointer-events-none absolute right-3 top-12 rotate-12"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[520px] flex-col items-center">
        <h2
          className="max-w-sm break-words font-bold leading-tight rotate-1"
          style={{
            fontFamily: 'var(--font-fredoka), sans-serif',
            fontSize: 'clamp(1.9rem, 8.5vw, 2.75rem)',
            color: PARTY_COLORS.plum,
          }}
        >
          Make a wish, then blow
        </h2>

        <div className="relative mt-6 flex w-full max-w-[320px] flex-col items-center">
          <BurstConfetti active={showReveal} originClass="left-1/2 top-1/3" />

          {/* Interactive cake button */}
          <button
            type="button"
            onClick={handleBlowOut}
            disabled={allOut}
            aria-label={allOut ? 'All candles blown out' : 'Blow out the birthday candles'}
            className="relative w-full rounded-2xl p-2 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#251B2E] disabled:cursor-default"
          >
            <svg viewBox="0 0 308 262" className="mx-auto block h-auto w-full" fill="none">
              {/* Candles */}
              {CANDLE_POSITIONS.map((x, i) => {
                const isLit = i >= blownCount;
                const isSmoking = i < blownCount;
                return (
                  <g key={x}>
                    {/* Candle stick */}
                    <rect
                      x={x - 6}
                      y={56}
                      width={12}
                      height={42}
                      rx="4"
                      fill={CANDLE_COLORS[i]}
                      stroke={PARTY_COLORS.plum}
                      strokeWidth="3.2"
                    />
                    <line x1={x} y1={50} x2={x} y2={56} stroke={PARTY_COLORS.plum} strokeWidth="2.8" />

                    {/* Flickering flame */}
                    {isLit ? (
                      <motion.g
                        style={{ transformOrigin: `${x}px 49px` }}
                        animate={
                          runAmbient
                            ? {
                                scaleY: [1, 1.18, 0.92, 1.1, 1],
                                scaleX: [1, 0.92, 1.06, 0.95, 1],
                                rotate: [-3, 3, -2, 2, -3],
                              }
                            : { scaleY: 1, scaleX: 1, rotate: 0 }
                        }
                        transition={{
                          duration: 0.75 + (i % 3) * 0.14,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                      >
                        <path
                          d={`M${x} 24 C ${x + 10} 36, ${x + 9} 49, ${x} 50 C ${x - 9} 49, ${x - 10} 36, ${x} 24 Z`}
                          fill={PARTY_COLORS.coral}
                          stroke={PARTY_COLORS.plum}
                          strokeWidth="2.4"
                        />
                        <path
                          d={`M${x} 33 C ${x + 5} 39, ${x + 4} 46, ${x} 47 C ${x - 4} 46, ${x - 5} 39, ${x} 33 Z`}
                          fill={PARTY_COLORS.cream}
                        />
                      </motion.g>
                    ) : null}

                    {/* Rising smoke curl */}
                    {isSmoking && !shouldReduceMotion ? (
                      <motion.path
                        d={`M${x} 46 C ${x - 6} 36, ${x + 8} 26, ${x - 2} 14`}
                        stroke={PARTY_COLORS.cream}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        initial={{ opacity: 0.95, y: 0 }}
                        animate={{ opacity: 0, y: -22 }}
                        transition={{ duration: 1.35, ease: 'easeOut' }}
                      />
                    ) : null}
                  </g>
                );
              })}

              {/* Top layer (pink) */}
              <rect
                x="62"
                y="96"
                width="184"
                height="42"
                rx="10"
                fill={PARTY_COLORS.pink}
                stroke={PARTY_COLORS.plum}
                strokeWidth="4"
              />
              {/* Top icing drips */}
              <path
                d="M62 106 Q74 128 86 108 Q98 124 110 108 Q126 132 142 108 Q158 122 172 108 Q188 130 206 108 Q222 124 236 108 Q242 108 246 104 L246 96 L62 96 Z"
                fill={PARTY_COLORS.cream}
                stroke={PARTY_COLORS.plum}
                strokeWidth="3.5"
                strokeLinejoin="round"
              />

              {/* Middle layer (teal) */}
              <rect
                x="42"
                y="138"
                width="224"
                height="48"
                rx="10"
                fill={PARTY_COLORS.teal}
                stroke={PARTY_COLORS.plum}
                strokeWidth="4"
              />
              {/* Middle icing drips */}
              <path
                d="M42 148 Q58 172 74 150 Q94 168 114 150 Q138 176 160 150 Q186 170 212 150 Q236 172 254 150 L266 146 L266 138 L42 138 Z"
                fill={PARTY_COLORS.coral}
                stroke={PARTY_COLORS.plum}
                strokeWidth="3.5"
                strokeLinejoin="round"
              />

              {/* Bottom layer (cream) */}
              <rect
                x="24"
                y="186"
                width="260"
                height="50"
                rx="12"
                fill={PARTY_COLORS.cream}
                stroke={PARTY_COLORS.plum}
                strokeWidth="4"
              />

              {/* Sprinkles across layers */}
              {[
                { x: 96, y: 128, c: PARTY_COLORS.coral, r: -25 },
                { x: 148, y: 124, c: PARTY_COLORS.teal, r: 30 },
                { x: 196, y: 129, c: PARTY_COLORS.marigold, r: -18 },
                { x: 84, y: 174, c: PARTY_COLORS.marigold, r: 22 },
                { x: 132, y: 172, c: PARTY_COLORS.pink, r: -30 },
                { x: 182, y: 176, c: PARTY_COLORS.cream, r: 15 },
                { x: 228, y: 172, c: PARTY_COLORS.marigold, r: -20 },
                { x: 64, y: 210, c: PARTY_COLORS.coral, r: 20 },
                { x: 108, y: 218, c: PARTY_COLORS.teal, r: -15 },
                { x: 154, y: 208, c: PARTY_COLORS.pink, r: 28 },
                { x: 200, y: 218, c: PARTY_COLORS.marigold, r: -24 },
                { x: 244, y: 210, c: PARTY_COLORS.coral, r: 16 },
              ].map((s, idx) => (
                <rect
                  key={idx}
                  x={s.x}
                  y={s.y}
                  width="12"
                  height="5"
                  rx="2.5"
                  fill={s.c}
                  stroke={PARTY_COLORS.plum}
                  strokeWidth="1.6"
                  transform={`rotate(${s.r} ${s.x + 6} ${s.y + 2.5})`}
                />
              ))}

              {/* Plate */}
              <rect
                x="10"
                y="234"
                width="288"
                height="16"
                rx="8"
                fill={PARTY_COLORS.plum}
              />
            </svg>
          </button>
        </div>

        {/* Blow button */}
        {!allOut ? (
          <button
            type="button"
            onClick={handleBlowOut}
            disabled={blowing}
            className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-full px-7 py-2.5 text-base font-extrabold transition-transform active:translate-x-[3px] active:translate-y-[3px] disabled:opacity-75"
            style={{
              backgroundColor: PARTY_COLORS.coral,
              color: PARTY_COLORS.plum,
              ...STICKER_CARD_STYLE,
            }}
          >
            {blowing ? 'Whoooosh…' : 'Blow them out'}
          </button>
        ) : null}

        {/* Final reveal card */}
        {showReveal ? (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.72, rotate: -4, opacity: 0 }}
            animate={{ scale: 1, rotate: -1.5, opacity: 1 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.25 }
                : { type: 'spring', stiffness: 280, damping: 16 }
            }
            className="mt-6 w-full max-w-md rounded-2xl p-6"
            style={{
              backgroundColor: PARTY_COLORS.cream,
              color: PARTY_COLORS.plum,
              ...STICKER_CARD_STYLE,
            }}
          >
            <p className="font-script text-3xl font-semibold leading-snug sm:text-4xl">
              {finalRevealText}
            </p>
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}