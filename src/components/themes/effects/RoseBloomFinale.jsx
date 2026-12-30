'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Images, RotateCcw } from 'lucide-react';
import { PetalShower } from '@/components/themes/effects/BackgroundEffects';

/**
 * Original layered SVG rose that blooms open gracefully.
 */
function BloomingRoseSvg({ shouldReduceMotion }) {
  const petalLayers = [
    { d: 'M60 60 C 42 36, 46 14, 60 12 C 74 14, 78 36, 60 60 Z', rot: 0, delay: 0.05, fill: '#b84b68' },
    { d: 'M60 60 C 42 36, 46 14, 60 12 C 74 14, 78 36, 60 60 Z', rot: 72, delay: 0.1, fill: '#c85b77' },
    { d: 'M60 60 C 42 36, 46 14, 60 12 C 74 14, 78 36, 60 60 Z', rot: 144, delay: 0.15, fill: '#b84b68' },
    { d: 'M60 60 C 42 36, 46 14, 60 12 C 74 14, 78 36, 60 60 Z', rot: 216, delay: 0.2, fill: '#c85b77' },
    { d: 'M60 60 C 42 36, 46 14, 60 12 C 74 14, 78 36, 60 60 Z', rot: 288, delay: 0.25, fill: '#b84b68' },
  ];

  const innerPetals = [
    { d: 'M60 60 C 48 44, 52 28, 60 28 C 68 28, 72 44, 60 60 Z', rot: 36, delay: 0.3, fill: '#e898a8' },
    { d: 'M60 60 C 48 44, 52 28, 60 28 C 68 28, 72 44, 60 60 Z', rot: 108, delay: 0.35, fill: '#f2b1be' },
    { d: 'M60 60 C 48 44, 52 28, 60 28 C 68 28, 72 44, 60 60 Z', rot: 180, delay: 0.4, fill: '#e898a8' },
    { d: 'M60 60 C 48 44, 52 28, 60 28 C 68 28, 72 44, 60 60 Z', rot: 252, delay: 0.45, fill: '#f2b1be' },
    { d: 'M60 60 C 48 44, 52 28, 60 28 C 68 28, 72 44, 60 60 Z', rot: 324, delay: 0.5, fill: '#e898a8' },
  ];

  return (
    <motion.svg
      width="116"
      height="116"
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      initial={shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={shouldReduceMotion ? { duration: 0.01 } : { duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto drop-shadow-lg"
    >
      {/* Leaves */}
      <path d="M60 60 C 32 76, 18 96, 36 102 C 50 100, 56 80, 60 60 Z" fill="#3a5a48" />
      <path d="M60 60 C 88 76, 102 96, 84 102 C 70 100, 64 80, 60 60 Z" fill="#2e4a3a" />

      {/* Outer petals */}
      {petalLayers.map((petal, idx) => (
        <motion.path
          key={`outer-${idx}`}
          d={petal.d}
          fill={petal.fill}
          fillOpacity="0.92"
          style={{ transformOrigin: '60px 60px' }}
          initial={
            shouldReduceMotion
              ? { rotate: petal.rot, scale: 1 }
              : { rotate: petal.rot - 18, scale: 0.35 }
          }
          animate={{ rotate: petal.rot, scale: 1 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : { duration: 0.75, delay: petal.delay, ease: [0.22, 1, 0.36, 1] }
          }
        />
      ))}

      {/* Inner petals */}
      {innerPetals.map((petal, idx) => (
        <motion.path
          key={`inner-${idx}`}
          d={petal.d}
          fill={petal.fill}
          fillOpacity="0.95"
          style={{ transformOrigin: '60px 60px' }}
          initial={
            shouldReduceMotion
              ? { rotate: petal.rot, scale: 1 }
              : { rotate: petal.rot + 20, scale: 0.25 }
          }
          animate={{ rotate: petal.rot, scale: 1 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : { duration: 0.65, delay: petal.delay, ease: [0.22, 1, 0.36, 1] }
          }
        />
      ))}

      {/* Warm gold stamen center */}
      <circle cx="60" cy="60" r="8" fill="#e6c38d" fillOpacity="0.95" />
      <circle cx="60" cy="60" r="4.5" fill="#9a6b31" fillOpacity="0.7" />
    </motion.svg>
  );
}

/**
 * Animated birthday candle that can be blown out by tap/click or keyboard (Enter / Space).
 */
function InteractiveCandle({ onBlowOut, blowing, shouldReduceMotion }) {
  return (
    <button
      type="button"
      onClick={onBlowOut}
      aria-label="Blow out the birthday candle to reveal your final note"
      className="group flex flex-col items-center rounded-2xl px-6 py-4 focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      <div className="relative flex h-44 w-28 flex-col items-center justify-end">
        {/* Flame glow */}
        {!blowing ? (
          <motion.div
            aria-hidden="true"
            animate={
              shouldReduceMotion
                ? { opacity: 0.6 }
                : { scale: [1, 1.12, 0.96, 1.06, 1], opacity: [0.5, 0.72, 0.55, 0.68, 0.5] }
            }
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-3 h-24 w-24 rounded-full blur-2xl"
            style={{ backgroundColor: 'rgba(255, 198, 108, 0.55)' }}
          />
        ) : null}

        {/* Flame SVG or rising smoke curl */}
        <div className="relative z-10 h-12 w-10">
          {!blowing ? (
            <motion.svg
              viewBox="0 0 40 48"
              className="h-full w-full"
              aria-hidden="true"
              animate={
                shouldReduceMotion
                  ? { scaleY: 1 }
                  : { scaleY: [1, 1.08, 0.94, 1.05, 1], rotate: [-2, 2.5, -1.5, 2, -2] }
              }
              style={{ transformOrigin: '20px 44px' }}
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <path
                d="M20 4 C 31 18, 33 32, 20 44 C 7 32, 9 18, 20 4 Z"
                fill="#ffb347"
              />
              <path
                d="M20 14 C 26 23, 27 32, 20 40 C 13 32, 14 23, 20 14 Z"
                fill="#fff4c4"
              />
            </motion.svg>
          ) : (
            <motion.svg
              viewBox="0 0 40 48"
              className="h-full w-full"
              aria-hidden="true"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: [0, 0.75, 0], y: -18 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
            >
              <path
                d="M20 42 C 14 32, 26 24, 18 14 C 14 9, 22 4, 22 2"
                stroke="#fbf2ee"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
                strokeOpacity="0.6"
              />
            </motion.svg>
          )}
        </div>

        {/* Wick */}
        <div className="h-2.5 w-0.5 rounded-full bg-[#241610]" aria-hidden="true" />

        {/* Candle body */}
        <div
          className="relative h-24 w-12 overflow-hidden rounded-t-md rounded-b-lg border shadow-xl"
          style={{
            background: 'linear-gradient(180deg, #fff6f2 0%, #f2cfd7 100%)',
            borderColor: 'rgba(255,255,255,0.4)',
          }}
          aria-hidden="true"
        >
          {/* Wax drip */}
          <div className="absolute left-1.5 top-0 h-5 w-2 rounded-b-full bg-white/70" />
          <div className="absolute right-2 top-0 h-3 w-1.5 rounded-b-full bg-white/60" />
        </div>

        {/* Saucer plate */}
        <div
          className="h-3 w-24 rounded-full border"
          style={{
            backgroundColor: 'var(--theme-accent, #e898a8)',
            borderColor: 'rgba(255,255,255,0.28)',
            opacity: 0.85,
          }}
          aria-hidden="true"
        />
      </div>

      <span
        className="mt-5 inline-flex items-center rounded-full border px-5 py-2 text-xs font-medium tracking-wide transition-opacity group-hover:opacity-90"
        style={{
          borderColor: 'var(--theme-accent, #e898a8)',
          color: 'var(--theme-accent, #e898a8)',
        }}
      >
        {blowing ? 'Making your wish…' : 'Make a wish — tap to blow out candle'}
      </span>
    </button>
  );
}

/**
 * Rich Rose Romance finale.
 * - For birthdays: interactive tap/keyboard candle → rose blooms + petal shower → final note.
 * - For other occasions: blooming rose + final note immediately.
 */
export function RoseBloomFinale({
  isBirthday,
  recipient,
  sender,
  finalReveal,
  hasPhotos,
  isEmbedded,
  onViewAllPhotos,
  onReplay,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [phase, setPhase] = useState(isBirthday ? 'candle' : 'bloomed'); // 'candle' | 'blowing' | 'bloomed'

  useEffect(() => {
    if (phase !== 'blowing') return undefined;
    const timer = window.setTimeout(() => {
      setPhase('bloomed');
    }, shouldReduceMotion ? 10 : 750);
    return () => window.clearTimeout(timer);
  }, [phase, shouldReduceMotion]);

  function handleBlowOut() {
    if (phase !== 'candle') return;
    setPhase(shouldReduceMotion ? 'bloomed' : 'blowing');
  }

  return (
    <div className="relative flex w-full flex-col items-center text-center">
      <PetalShower active={phase === 'bloomed'} />

      {phase !== 'bloomed' ? (
        <motion.div
          key="candle-phase"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10 flex flex-col items-center"
        >
          <p
            className="text-xs uppercase tracking-[0.22em]"
            style={{ color: 'var(--theme-accent, #e898a8)' }}
          >
            Happy Birthday, {recipient}
          </p>
          <InteractiveCandle
            onBlowOut={handleBlowOut}
            blowing={phase === 'blowing'}
            shouldReduceMotion={shouldReduceMotion}
          />
          <button
            type="button"
            onClick={() => setPhase('bloomed')}
            className="mt-2 text-[11px] underline-offset-4 hover:underline"
            style={{ color: 'var(--theme-muted, #d2b2ba)' }}
          >
            Skip to final note
          </button>
        </motion.div>
      ) : (
        <motion.div
          key="bloomed-phase"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={shouldReduceMotion ? { duration: 0.01 } : { duration: 0.55 }}
          className="relative z-10 w-full"
        >
          <BloomingRoseSvg shouldReduceMotion={shouldReduceMotion} />

          <div
            className="mt-4 w-full rounded-2xl border px-6 py-7 shadow-2xl"
            style={{
              backgroundColor: 'var(--theme-surface, #2b141c)',
              borderColor: 'var(--theme-accent, #e898a8)',
            }}
          >
            <p
              className="text-[11px] uppercase tracking-[0.22em]"
              style={{ color: 'var(--theme-accent, #e898a8)' }}
            >
              One last thing
            </p>
            <p
              className="mt-3 whitespace-pre-line text-2xl font-semibold leading-snug"
              style={{ fontFamily: 'var(--theme-font-display)' }}
            >
              {finalReveal}
            </p>
            {sender ? (
              <p
                className="mt-5 text-2xl"
                style={{
                  fontFamily: 'var(--theme-font-script)',
                  color: 'var(--theme-accent, #e898a8)',
                }}
              >
                Always, {sender}
              </p>
            ) : null}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {hasPhotos ? (
              <button
                type="button"
                onClick={onViewAllPhotos}
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium"
                style={{
                  borderColor: 'var(--theme-accent, #e898a8)',
                  color: 'var(--theme-accent, #e898a8)',
                }}
              >
                <Images className="h-3.5 w-3.5" aria-hidden="true" />
                View all photos
              </button>
            ) : null}

            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium"
              style={{
                borderColor: 'var(--theme-border, #572a39)',
                color: 'var(--theme-text, #fbf2ee)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay
            </button>

            {!isEmbedded ? (
              <Link
                href="/create"
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: 'var(--theme-accent, #e898a8)',
                  color: 'var(--theme-accent-contrast, #1c0d12)',
                }}
              >
                Make one for someone
              </Link>
            ) : null}
          </div>
        </motion.div>
      )}
    </div>
  );
}
