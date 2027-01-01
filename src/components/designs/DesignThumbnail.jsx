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
  const isHerNight = design?.templateId === 'her_night';

  if (isHerNight) {
    return (
      <div
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden p-4 text-center ${className}`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 110%, rgba(122,59,94,0.85) 0%, #3d1d5c 45%, #160a26 100%)',
          color: '#fbf6f1',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-6 top-5 h-1.5 w-1.5 rounded-full bg-[#fbf6f1]/85"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-8 top-7 h-1 w-1 rounded-full bg-[#e9c98c]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 left-9 h-1 w-1 rounded-full bg-[#e58fa8]"
        />
        <svg width="26" height="26" viewBox="0 0 48 48" fill="none" className="mb-1.5" aria-hidden="true">
          <path
            d="M24 2 L27.8 18.8 L44 24 L27.8 29.2 L24 46 L20.2 29.2 L4 24 L20.2 18.8 Z"
            fill="#e9c98c"
            style={{ filter: 'drop-shadow(0 0 8px rgba(233,201,140,0.85))' }}
          />
        </svg>
        <p className="font-display text-3xl font-medium italic leading-tight text-[#e9c98c]">
          Her Night
        </p>
        <p className="mt-1 text-[10px] tracking-[0.14em] text-[#fbf6f1]/78">
          Star sky · Letter · Games · Candles
        </p>
      </div>
    );
  }

  if (isYearRewind) {
    return (
      <div
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden p-4 text-center ${className}`}
        style={{
          backgroundImage: 'url(/assets/newyear/fireworks-poster.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#fff8ec',
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(24,10,16,0.52) 0%, rgba(16,10,18,0.45) 55%, rgba(12,8,10,0.82) 100%)',
          }}
        />
        <span className="relative z-10 rounded-full border border-[#f0c46c]/45 bg-black/45 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#f0c46c] backdrop-blur-xs">
          11:59 → Dawn
        </span>
        <p className="relative z-10 mt-2 font-display text-3xl font-semibold leading-tight tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
          2026 → 2027
        </p>
        <p className="relative z-10 mt-1 font-script text-lg text-[#f7dca8] drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
          Prints · Letter · Fireworks · Dawn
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