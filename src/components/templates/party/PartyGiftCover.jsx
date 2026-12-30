'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import {
  BurstConfetti,
  PARTY_COLORS,
  SmileySticker,
  StarSticker,
} from '@/components/templates/party/PartyStickers';

/**
 * Full-screen marigold gift cover with slow-turning sunburst stripes,
 * "Oi [name]!", switching Caveat line after 2s, and a hopping/wobbling coral gift box.
 * On tap/Enter/Space: box squashes, lid flies off spinning, confetti bursts, wipes to wish.
 */
export function PartyGiftCover({ recipientName, onOpened, embedded = false }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();

  const [teaserFlipped, setTeaserFlipped] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTeaserFlipped(true);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, []);

  function handleOpen() {
    if (opening) return;
    if (shouldReduceMotion) {
      onOpened();
      return;
    }
    setOpening(true);
    window.setTimeout(() => {
      onOpened();
    }, 680);
  }

  return (
    <main
      className={`relative flex flex-col items-center justify-center overflow-hidden px-5 py-10 text-center ${
        embedded ? 'min-h-[540px]' : 'min-h-dvh'
      }`}
      style={{ backgroundColor: PARTY_COLORS.marigold, color: PARTY_COLORS.plum }}
    >
      {/* Slow-turning sunburst stripes */}
      <motion.div
        aria-hidden="true"
        animate={shouldReduceMotion || !isVisible ? { rotate: 0 } : { rotate: 360 }}
        transition={{ duration: 42, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[180vmax] w-[180vmax] -translate-x-1/2 -translate-y-1/2 will-change-transform"
        style={{
          background:
            'repeating-conic-gradient(from 0deg, rgba(255,246,233,0.28) 0deg 15deg, rgba(255,194,60,0) 15deg 30deg)',
        }}
      />

      {/* Edge stickers */}
      <StarSticker size={48} fill={PARTY_COLORS.pink} className="pointer-events-none absolute left-4 top-8 -rotate-12" />
      <SmileySticker size={46} fill={PARTY_COLORS.teal} className="pointer-events-none absolute right-4 top-14 rotate-12" />

      <div className="relative z-10 flex w-full max-w-[520px] flex-col items-center">
        <h1
          className="break-words font-bold leading-none -rotate-2"
          style={{
            fontFamily: 'var(--font-fredoka), sans-serif',
            fontSize: 'clamp(2.6rem, 11vw, 4.2rem)',
            color: PARTY_COLORS.plum,
          }}
        >
          Oi {recipientName}!
        </h1>

        <p
          className="mt-3 min-h-[2.2rem] rotate-1 font-script text-3xl font-semibold sm:text-4xl"
          style={{ color: PARTY_COLORS.plum }}
        >
          {teaserFlipped ? '…okay fine, open it' : "Don't open this…"}
        </p>

        {/* Big coral gift box (~70% screen width, capped tidily) */}
        <div className="relative mt-10 flex w-[72%] max-w-[290px] flex-col items-center">
          <BurstConfetti active={opening} originClass="left-1/2 top-1/3" />

          <button
            type="button"
            onClick={handleOpen}
            aria-label={`Open ${recipientName}'s birthday gift box`}
            className="group relative flex w-full flex-col items-center rounded-2xl p-2 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#251B2E]"
          >
            <motion.div
              animate={
                opening
                  ? { scaleX: 1.16, scaleY: 0.78, y: 12 }
                  : shouldReduceMotion || !isVisible
                    ? { y: 0, rotate: 0 }
                    : { y: [0, -14, 0, -6, 0], rotate: [0, -3, 3, -1.5, 0] }
              }
              transition={
                opening
                  ? { duration: 0.25, ease: 'easeOut' }
                  : {
                      duration: 0.85,
                      repeat: Infinity,
                      repeatDelay: 1.15,
                      ease: [0.22, 1, 0.36, 1],
                    }
              }
              className="relative w-full"
            >
              {/* Lid (flies off spinning when opened) */}
              <motion.div
                animate={
                  opening
                    ? { y: -220, x: 95, rotate: 140, opacity: 0 }
                    : { y: 0, x: 0, rotate: 0, opacity: 1 }
                }
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-20 mx-auto w-[108%] -ml-[4%]"
              >
                {/* Teal bow */}
                <svg viewBox="0 0 140 52" className="mx-auto -mb-3 h-14 w-32" aria-hidden="true">
                  <path
                    d="M66 36 C 42 4, 10 8, 14 28 C 18 46, 50 46, 66 38 Z"
                    fill={PARTY_COLORS.teal}
                    stroke={PARTY_COLORS.plum}
                    strokeWidth="4"
                  />
                  <path
                    d="M74 36 C 98 4, 130 8, 126 28 C 122 46, 90 46, 74 38 Z"
                    fill={PARTY_COLORS.teal}
                    stroke={PARTY_COLORS.plum}
                    strokeWidth="4"
                  />
                  <rect
                    x="58"
                    y="24"
                    width="24"
                    height="24"
                    rx="7"
                    fill={PARTY_COLORS.marigold}
                    stroke={PARTY_COLORS.plum}
                    strokeWidth="4"
                  />
                </svg>

                {/* Lid bar */}
                <div
                  className="relative h-12 w-full rounded-xl"
                  style={{
                    backgroundColor: PARTY_COLORS.coral,
                    border: `4px solid ${PARTY_COLORS.plum}`,
                    boxShadow: `6px 6px 0 ${PARTY_COLORS.plum}`,
                  }}
                >
                  <div
                    className="absolute inset-y-0 left-1/2 w-9 -translate-x-1/2"
                    style={{
                      backgroundColor: PARTY_COLORS.teal,
                      borderLeft: `4px solid ${PARTY_COLORS.plum}`,
                      borderRight: `4px solid ${PARTY_COLORS.plum}`,
                    }}
                  />
                </div>
              </motion.div>

              {/* Gift box body */}
              <div
                className="relative -mt-1 h-40 w-full rounded-b-2xl"
                style={{
                  backgroundColor: PARTY_COLORS.coral,
                  border: `4px solid ${PARTY_COLORS.plum}`,
                  boxShadow: `7px 7px 0 ${PARTY_COLORS.plum}`,
                }}
              >
                {/* Vertical teal ribbon */}
                <div
                  className="absolute inset-y-0 left-1/2 w-9 -translate-x-1/2"
                  style={{
                    backgroundColor: PARTY_COLORS.teal,
                    borderLeft: `4px solid ${PARTY_COLORS.plum}`,
                    borderRight: `4px solid ${PARTY_COLORS.plum}`,
                  }}
                />
                {/* Horizontal teal ribbon */}
                <div
                  className="absolute inset-x-0 top-1/2 h-8 -translate-y-1/2"
                  style={{
                    backgroundColor: PARTY_COLORS.teal,
                    borderTop: `4px solid ${PARTY_COLORS.plum}`,
                    borderBottom: `4px solid ${PARTY_COLORS.plum}`,
                  }}
                />
                {/* Playful tape highlight */}
                <span
                  aria-hidden="true"
                  className="absolute left-3 top-3 h-4 w-4 rounded-full bg-[#FFF6E9]/45"
                />
              </div>
            </motion.div>

            <span
              className="mt-8 inline-flex min-h-[44px] items-center justify-center rounded-full px-6 py-2.5 text-sm font-extrabold transition-transform group-active:translate-x-[3px] group-active:translate-y-[3px]"
              style={{
                backgroundColor: PARTY_COLORS.cream,
                color: PARTY_COLORS.plum,
                border: `3px solid ${PARTY_COLORS.plum}`,
                boxShadow: `5px 5px 0 ${PARTY_COLORS.plum}`,
              }}
            >
              Tap to open gift!
            </span>
          </button>
        </div>
      </div>

      {/* Wipe transition curtain */}
      {opening && !shouldReduceMotion ? (
        <motion.div
          aria-hidden="true"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ delay: 0.36, duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'bottom center', backgroundColor: PARTY_COLORS.cream }}
          className={`pointer-events-none inset-0 z-40 ${embedded ? 'absolute' : 'fixed'}`}
        />
      ) : null}
    </main>
  );
}
