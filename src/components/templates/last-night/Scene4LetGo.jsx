'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FastForward, Flame, RotateCcw } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';

const EMBERS = [
  { x: 24, d: 0, s: 4 },
  { x: 38, d: 0.4, s: 5 },
  { x: 50, d: 0.2, s: 3.5 },
  { x: 61, d: 0.7, s: 4.5 },
  { x: 74, d: 0.5, s: 3.5 },
  { x: 45, d: 1.0, s: 4 },
  { x: 57, d: 1.2, s: 5 },
];

/**
 * Scene 4 — Let go (optional, sender can toggle off):
 * By the night beach (beach-night.jpg), the hard things of 2026 are written on slips
 * pinned to a minimalist Kochi Pappanji effigy silhouette.
 * Tap "Set it alight": warm flames, rising embers & soft smoke, then quiet calm.
 */
export function Scene4LetGo({ version, onSkip }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const sectionRef = useRef(null);
  const inView = useInViewport(sectionRef);
  const timerRef = useRef(0);

  // 'ready' | 'burning' | 'calm'
  const [stage, setStage] = useState('ready');

  useEffect(() => {
    return () => {
      const tid = timerRef.current;
      if (tid) window.clearTimeout(tid);
    };
  }, []);

  function ignite() {
    if (stage !== 'ready') return;
    if (shouldReduceMotion) {
      setStage('calm');
      return;
    }
    setStage('burning');
    timerRef.current = window.setTimeout(() => {
      setStage('calm');
    }, 3600);
  }

  function resetBurn() {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setStage('ready');
  }

  const runFire = stage === 'burning' && isVisible && inView && !shouldReduceMotion;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="ln-letgo-heading"
      className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-20 text-center"
      style={{ color: version.text }}
    >
      {/* Real starry beach backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(/assets/newyear/beach-night.jpg)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a0c14]/75 via-[#18100c]/55 to-[#120b07]/92"
      />

      {/* Warm bonfire beach glow intensifies while burning */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: stage === 'burning' ? 0.72 : stage === 'calm' ? 0.24 : 0.14,
          scale: stage === 'burning' ? 1.18 : 1,
        }}
        transition={{ duration: 0.9 }}
        className="pointer-events-none absolute bottom-12 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, #ff9933 0%, #c94e1f 55%, transparent 75%)' }}
      />

      {onSkip ? (
        <button
          type="button"
          onClick={onSkip}
          className="absolute right-4 top-20 z-30 inline-flex min-h-[40px] items-center gap-1 rounded-full border border-white/25 bg-black/35 px-3.5 text-xs font-medium text-white/90 hover:bg-black/55"
        >
          Skip
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      <div className="relative z-10 mx-auto flex w-full max-w-[440px] flex-col items-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em]" style={{ color: version.accent }}>
          By the beach · Kochi tradition
        </p>
        <h2
          id="ln-letgo-heading"
          className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl"
        >
          Let go of 2026
        </h2>
        <p className="mt-2 max-w-xs text-sm" style={{ color: version.muted }}>
          {stage === 'calm'
            ? 'The fire has quieted. Stepping forward lighter.'
            : 'Leave the heavier parts of the year behind before midnight.'}
        </p>

        {/* Pappanji effigy silhouette + pinned paper slips + flames & embers */}
        <div className="relative mt-6 flex h-72 w-full max-w-[300px] flex-col items-center justify-end">
          {/* Rising embers while burning */}
          {runFire ? (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {EMBERS.map((e, idx) => (
                <motion.span
                  key={idx}
                  initial={{ y: 210, x: 0, opacity: 0 }}
                  animate={{
                    y: -20,
                    x: [0, idx % 2 === 0 ? 16 : -16, idx % 2 === 0 ? -8 : 8],
                    opacity: [0, 1, 0.7, 0],
                  }}
                  transition={{ duration: 2.1, delay: e.d, repeat: Infinity, ease: 'easeOut' }}
                  style={{ left: `${e.x}%`, width: e.s, height: e.s }}
                  className="absolute rounded-full bg-[#ffd07a] shadow-[0_0_8px_#ff8822]"
                />
              ))}
            </div>
          ) : null}

          {/* Refined minimalist Pappanji straw/wood effigy SVG */}
          <motion.svg
            viewBox="0 0 220 250"
            className="h-60 w-52"
            fill="none"
            animate={{ opacity: stage === 'calm' ? 0.3 : 1 }}
            transition={{ duration: 1.0 }}
            aria-label="Symbolic old year effigy by the beach"
          >
            {/* Wood bonfire base logs */}
            <path d="M58 232 L162 214 M58 214 L162 232" stroke="#5b3b24" strokeWidth="10" strokeLinecap="round" />
            <ellipse cx="110" cy="236" rx="68" ry="8" fill="rgba(0,0,0,0.45)" />

            {/* Frame poles */}
            <line x1="110" y1="54" x2="110" y2="220" stroke="#7d5838" strokeWidth="6" strokeLinecap="round" />
            <line x1="56" y1="108" x2="164" y2="108" stroke="#7d5838" strokeWidth="5" strokeLinecap="round" />

            {/* Layered coat / straw body */}
            <path
              d="M72 104 L148 104 L160 206 L60 206 Z"
              fill="#3d2c20"
              stroke="#9e7a54"
              strokeWidth="2"
            />
            {/* Simple hat & beard silhouette (respectful Pappanji figure, non-cartoon) */}
            <circle cx="110" cy="68" r="21" fill="#523b2c" stroke="#9e7a54" strokeWidth="1.5" />
            <path d="M92 74 Q110 102 128 74" fill="#c9bca8" opacity="0.7" />
            <rect x="82" y="47" width="56" height="6" rx="3" fill="#2c1f16" />
            <path d="M92 47 L96 24 L124 24 L128 47 Z" fill="#2c1f16" />
          </motion.svg>

          {/* Pinned paper slips carrying the hard things */}
          {stage !== 'calm' ? (
            <div className="pointer-events-none absolute inset-x-4 top-24 z-10 flex flex-col items-center gap-1.5">
              {(version.letGoItems || []).slice(0, 3).map((item, idx) => (
                <motion.span
                  key={item}
                  animate={
                    stage === 'burning'
                      ? { opacity: 0, y: -14, scale: 0.9 }
                      : { opacity: 0.95, y: 0, scale: 1 }
                  }
                  transition={{ delay: idx * 0.45, duration: 0.9 }}
                  className="max-w-full rounded-[2px] border border-[#c6b193] bg-[#f7ecda] px-2.5 py-1 font-script text-sm font-semibold text-[#3d2c1e] shadow-sm"
                  style={{ transform: `rotate(${idx % 2 === 0 ? -3 : 3}deg)` }}
                >
                  {item}
                </motion.span>
              ))}
            </div>
          ) : null}

          {/* Flames rising while burning */}
          {runFire ? (
            <svg
              viewBox="0 0 220 180"
              className="pointer-events-none absolute bottom-4 left-1/2 z-20 h-44 w-52 -translate-x-1/2"
              fill="none"
              aria-hidden="true"
            >
              <motion.path
                d="M110 14 C136 58, 162 96, 152 146 C144 166, 76 166, 68 146 C58 96, 84 58, 110 14 Z"
                fill="rgba(255, 118, 32, 0.78)"
                animate={{ scaleY: [0.92, 1.08, 0.96, 1.04, 0.92], scaleX: [1, 0.94, 1.05, 0.96, 1] }}
                transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '110px 156px' }}
              />
              <motion.path
                d="M110 54 C126 84, 140 110, 134 146 C128 160, 92 160, 86 146 C80 110, 94 84, 110 54 Z"
                fill="rgba(255, 214, 102, 0.88)"
                animate={{ scaleY: [1, 1.12, 0.9, 1.06, 1] }}
                transition={{ duration: 0.55, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '110px 156px' }}
              />
            </svg>
          ) : null}
        </div>

        {/* Action button */}
        <div className="mt-6">
          {stage === 'ready' ? (
            <button
              type="button"
              onClick={ignite}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#e3863d] px-6 py-2.5 text-sm font-semibold text-[#1f1006] shadow-lg transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <Flame className="h-4 w-4" aria-hidden="true" />
              Tap to set it alight
            </button>
          ) : stage === 'burning' ? (
            <p className="font-script text-2xl text-[#ffd59c]">Letting it go…</p>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <p className="font-script text-2xl text-[#f7dca8]">
                All calm now. Ready for midnight.
              </p>
              <button
                type="button"
                onClick={resetBurn}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/25 bg-black/35 px-4 py-1.5 text-xs font-medium text-white/90 hover:bg-black/55"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}