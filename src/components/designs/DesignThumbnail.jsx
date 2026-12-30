'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { getThemeStyle } from '@/lib/themes/applyTheme';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';

/**
 * Shared visual thumbnail card for Momently designs.
 * Reused across /designs, the home page, and the /create design picker.
 */
export function DesignThumbnail({ design, className = 'h-44', animate = true }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const shouldAnimate = animate && isVisible && !shouldReduceMotion;

  const isBlush = design?.templateId === 'blush_love_story';
  const isPartyPop = design?.templateId === 'party_pop';
  const isYearRewind = design?.templateId === 'year_rewind';

  if (isYearRewind) {
    return (
      <div
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden p-4 text-center ${className}`}
        style={{
          background:
            'linear-gradient(155deg, #190d22 0%, #2a1535 55%, #1b140d 100%)',
          color: '#fdf2f4',
        }}
      >
        {/* Subtle look-color dots representing Partner, Friend, Family */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-4 h-2.5 w-2.5 rounded-full bg-[#ecc0c9] opacity-80 shadow-[0_0_10px_#ecc0c9]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-6 h-2.5 w-2.5 rounded-[2px] bg-[#38f2d8] opacity-85"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 left-6 h-2.5 w-2.5 rounded-full bg-[#f0c874] opacity-85 shadow-[0_0_10px_#f0c874]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 right-5 h-2.5 w-2.5 rounded-[2px] bg-[#ff5ca8] opacity-80"
        />

        <span className="rounded-full border border-[#ecc0c9]/35 bg-[#361d40]/75 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ecc0c9]">
          2026 Rewind
        </span>
        <p className="mt-2 font-display text-4xl font-bold leading-none tracking-tight text-[#fdf2f4]">
          2026 → 2027
        </p>
        <p className="mt-1.5 font-script text-xl text-[#f0c874]">
          Photos · Thanks · Fireworks
        </p>
      </div>
    );
  }

  if (isPartyPop) {
    return (
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden p-4 ${className}`}
        style={{
          backgroundColor: '#FFC23C',
          backgroundImage:
            'repeating-conic-gradient(from 0deg, rgba(255,246,233,0.34) 0deg 15deg, rgba(255,194,60,0) 15deg 30deg)',
          color: '#251B2E',
        }}
      >
        {/* Corner stickers */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-3 h-4 w-4 rotate-12 rounded-full border-2 border-[#251B2E] bg-[#1FB5A8]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 -rotate-12 rounded-[3px] border-2 border-[#251B2E] bg-[#FFC9D6]"
        />

        {/* Sticker-book gift card */}
        <div
          className="relative -rotate-2 rounded-xl px-5 py-3.5 text-center"
          style={{
            backgroundColor: '#FFF6E9',
            border: '3px solid #251B2E',
            boxShadow: '4px 4px 0 #251B2E',
          }}
        >
          {/* Mini coral gift box */}
          <div className="mx-auto mb-1.5 flex w-10 flex-col items-center" aria-hidden="true">
            <div className="flex gap-0.5 -mb-0.5">
              <span className="h-2.5 w-3 -rotate-12 rounded-full border-2 border-[#251B2E] bg-[#1FB5A8]" />
              <span className="h-2.5 w-3 rotate-12 rounded-full border-2 border-[#251B2E] bg-[#1FB5A8]" />
            </div>
            <div className="relative h-2.5 w-10 rounded-t-[3px] border-2 border-[#251B2E] bg-[#FF6B57]">
              <span className="absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 border-x border-[#251B2E] bg-[#1FB5A8]" />
            </div>
            <div className="relative -mt-[2px] h-5 w-9 rounded-b-[3px] border-2 border-[#251B2E] bg-[#FF6B57]">
              <span className="absolute inset-y-0 left-1/2 w-2 -translate-x-1/2 border-x border-[#251B2E] bg-[#1FB5A8]" />
            </div>
          </div>

          <p
            className="text-lg font-bold leading-none text-[#251B2E]"
            style={{ fontFamily: 'var(--font-fredoka), sans-serif' }}
          >
            Oi friend!
          </p>
          <p className="mt-1 text-[10px] font-bold tracking-wide text-[#574863]">
            Gift · Balloons · Cake · Polaroids
          </p>
        </div>
      </div>
    );
  }

  if (isBlush) {
    return (
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden p-4 ${className}`}
        style={{
          background:
            'linear-gradient(155deg, #fdf6ef 0%, #f9e0e6 55%, #f5ccd6 100%)',
          color: '#3b2428',
        }}
      >
        {shouldAnimate ? (
          <>
            <motion.span
              aria-hidden="true"
              animate={{ y: [6, -6, 6], opacity: [0.45, 0.85, 0.45] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute left-4 top-5 text-sm text-[#d96b85]"
            >
              ♥
            </motion.span>
            <motion.span
              aria-hidden="true"
              animate={{ y: [-5, 5, -5], opacity: [0.35, 0.75, 0.35] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute bottom-5 right-5 text-xs text-[#b8324f]"
            >
              ♥
            </motion.span>
          </>
        ) : null}

        {/* Mini tilted scrapbook envelope */}
        <div className="relative -rotate-2 rounded-lg border border-[#e3c3ca] bg-[#fffaf5] px-5 py-4 text-center shadow-[0_12px_28px_rgba(59,36,40,0.12)]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 left-1/2 h-3.5 w-14 -translate-x-1/2 rotate-2 rounded-[2px] opacity-80"
            style={{
              background:
                'repeating-linear-gradient(45deg, rgba(244,193,205,0.9) 0px, rgba(244,193,205,0.9) 5px, rgba(255,244,246,0.9) 5px, rgba(255,244,246,0.9) 10px)',
            }}
          />
          <p className="font-script text-2xl font-semibold leading-none text-[#b8324f]">
            For you
          </p>
          <p className="mt-1 text-[10px] tracking-wide text-[#7a585e]">
            Envelope · Polaroids · Heart collage
          </p>
        </div>

        {/* Mini tilted Polaroid corner peeking in */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 -left-2 h-16 w-14 rotate-[-12deg] rounded-[2px] border border-[#e7cbd0] bg-[#fffdf9] p-1 pb-3 shadow-md"
        >
          <div className="h-full w-full rounded-[1px] bg-[#f4ced7]" />
        </div>
      </div>
    );
  }

  const themeVars = getThemeStyle(design);

  return (
    <div
      className={`relative flex w-full flex-col justify-end overflow-hidden p-4 text-left ${className}`}
      style={{
        ...themeVars,
        backgroundColor: 'var(--theme-bg)',
        backgroundImage: 'var(--theme-bg-layer)',
        color: 'var(--theme-text)',
      }}
    >
      <p
        className="text-2xl font-semibold leading-none"
        style={{ fontFamily: 'var(--theme-font-display)' }}
      >
        {design?.name}
      </p>
      {design?.description ? (
        <p
          className="mt-1 line-clamp-1 text-xs"
          style={{ color: 'var(--theme-muted)' }}
        >
          {design.description}
        </p>
      ) : null}
    </div>
  );
}