'use client';

import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';
import {
  BurstConfetti,
  LETTER_COLORS,
  LightningSticker,
  PARTY_COLORS,
  WowBurstSticker,
} from '@/components/templates/party/PartyStickers';

const TITLE_WORDS = ['HAPPY', 'BIRTHDAY'];

/**
 * Section 2: "HAPPY BIRTHDAY" bounces in letter by letter in accent colours with plum outline,
 * name slams in with a tiny shake, bunting drops & swings, two party poppers fire from corners,
 * Caveat headline, and bouncing "scroll, there's more" arrow.
 */
export function PartyWishSection({ recipientName, headline, embedded = false }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const sectionRef = useRef(null);
  const inView = useInViewport(sectionRef);
  const runAmbient = isVisible && inView && !shouldReduceMotion;

  let colorCursor = 0;

  return (
    <motion.section
      ref={sectionRef}
      animate={
        shouldReduceMotion
          ? { x: 0 }
          : { x: [0, -6, 6, -4, 4, 0] }
      }
      transition={{ delay: 0.55, duration: 0.35 }}
      className={`relative flex flex-col items-center justify-between overflow-hidden px-4 pb-10 pt-4 text-center ${
        embedded ? 'min-h-[520px]' : 'min-h-dvh'
      }`}
      style={{ backgroundColor: PARTY_COLORS.cream, color: PARTY_COLORS.plum }}
    >
      {/* Dropping & swinging bunting */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? { y: 0 } : { y: -80 }}
        animate={
          runAmbient
            ? { y: 0, rotate: [-1.2, 1.2, -1.2] }
            : { y: 0, rotate: 0 }
        }
        transition={{
          y: { type: 'spring', stiffness: 190, damping: 14 },
          rotate: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
        }}
        style={{ transformOrigin: 'top center' }}
        className="w-full max-w-[540px]"
      >
        <svg viewBox="0 0 520 74" className="h-14 w-full sm:h-16" fill="none">
          <path d="M0 8 Q260 44 520 8" stroke={PARTY_COLORS.plum} strokeWidth="3" />
          {[
            { x: 40, y: 15, c: PARTY_COLORS.coral },
            { x: 105, y: 23, c: PARTY_COLORS.marigold },
            { x: 170, y: 27, c: PARTY_COLORS.teal },
            { x: 235, y: 29, c: PARTY_COLORS.pink },
            { x: 300, y: 27, c: PARTY_COLORS.coral },
            { x: 365, y: 23, c: PARTY_COLORS.marigold },
            { x: 430, y: 15, c: PARTY_COLORS.teal },
          ].map((flag, i) => (
            <polygon
              key={i}
              points={`${flag.x},${flag.y} ${flag.x + 48},${flag.y} ${flag.x + 24},${flag.y + 42}`}
              fill={flag.c}
              stroke={PARTY_COLORS.plum}
              strokeWidth="3"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      </motion.div>

      {/* Edge stickers */}
      <LightningSticker size={40} className="pointer-events-none absolute left-2 top-36 -rotate-12" />
      <WowBurstSticker size={70} className="pointer-events-none absolute right-2 top-28 rotate-6" />

      {/* Center wish */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-[520px] flex-col items-center py-6">
        <div className="space-y-1">
          {TITLE_WORDS.map((word, wIdx) => (
            <div
              key={word}
              aria-label={word}
              className={`flex flex-wrap justify-center gap-0.5 ${wIdx === 0 ? '-rotate-2' : 'rotate-1'}`}
            >
              {Array.from(word).map((char, cIdx) => {
                const bg = LETTER_COLORS[colorCursor % LETTER_COLORS.length];
                colorCursor += 1;
                return (
                  <motion.span
                    key={`${word}-${cIdx}`}
                    aria-hidden="true"
                    initial={
                      shouldReduceMotion
                        ? { opacity: 1, y: 0, scale: 1 }
                        : { opacity: 0, y: -40, scale: 0.6, rotate: cIdx % 2 === 0 ? -12 : 12 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                    transition={
                      shouldReduceMotion
                        ? { duration: 0.01 }
                        : {
                            delay: (wIdx * 5 + cIdx) * 0.04,
                            type: 'spring',
                            stiffness: 320,
                            damping: 14,
                          }
                    }
                    className="inline-block font-bold leading-none"
                    style={{
                      fontFamily: 'var(--font-fredoka), sans-serif',
                      fontSize: 'clamp(2.4rem, 11vw, 4rem)',
                      color: bg,
                      WebkitTextStroke: `2.5px ${PARTY_COLORS.plum}`,
                      textShadow: `3px 3px 0 ${PARTY_COLORS.plum}`,
                    }}
                  >
                    {char}
                  </motion.span>
                );
              })}
            </div>
          ))}
        </div>

        {/* Slammed recipient name */}
        <motion.h1
          initial={shouldReduceMotion ? { opacity: 1 } : { scale: 2.2, opacity: 0, rotate: -6 }}
          animate={{ scale: 1, opacity: 1, rotate: -2 }}
          transition={
            shouldReduceMotion
              ? { duration: 0.01 }
              : { delay: 0.48, type: 'spring', stiffness: 280, damping: 14 }
          }
          className="mt-4 max-w-full break-words px-2 font-bold leading-[0.95]"
          style={{
            fontFamily: 'var(--font-fredoka), sans-serif',
            fontSize: 'clamp(3rem, 14vw, 5.2rem)',
            color: PARTY_COLORS.plum,
          }}
        >
          {recipientName}!
        </motion.h1>

        <motion.p
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.72, duration: 0.35 }}
          className="mt-4 max-w-sm rotate-1 px-2 font-script text-3xl font-semibold leading-snug sm:text-4xl"
          style={{ color: PARTY_COLORS.plum }}
        >
          {headline}
        </motion.p>
      </div>

      {/* Two corner party poppers firing */}
      <div aria-hidden="true" className="pointer-events-none absolute bottom-10 left-2">
        <BurstConfetti active={!shouldReduceMotion} originClass="left-10 top-0" />
        <svg width="46" height="46" viewBox="0 0 56 56" className="-rotate-12">
          <polygon
            points="6,48 24,10 42,28"
            fill={PARTY_COLORS.marigold}
            stroke={PARTY_COLORS.plum}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <line x1="16" y1="30" x2="31" y2="39" stroke={PARTY_COLORS.coral} strokeWidth="4" />
        </svg>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute bottom-10 right-2">
        <BurstConfetti active={!shouldReduceMotion} originClass="left-2 top-0" />
        <svg width="46" height="46" viewBox="0 0 56 56" className="scale-x-[-1] -rotate-12">
          <polygon
            points="6,48 24,10 42,28"
            fill={PARTY_COLORS.teal}
            stroke={PARTY_COLORS.plum}
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <line x1="16" y1="30" x2="31" y2="39" stroke={PARTY_COLORS.pink} strokeWidth="4" />
        </svg>
      </div>

      {/* Bouncing scroll arrow */}
      <div className="relative z-10 flex flex-col items-center">
        <p className="font-script text-2xl font-semibold" style={{ color: PARTY_COLORS.plum }}>
          scroll, there&apos;s more
        </p>
        <motion.svg
          width="28"
          height="30"
          viewBox="0 0 28 30"
          fill="none"
          aria-hidden="true"
          animate={runAmbient ? { y: [0, 7, 0] } : { y: 0 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-1"
        >
          <path
            d="M14 3 V25 M6 18 L14 26 L22 18"
            stroke={PARTY_COLORS.plum}
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </motion.svg>
      </div>
    </motion.section>
  );
}
