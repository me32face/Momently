'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';

const SCENES = [
  { id: 'envelope', label: 'Envelope cover' },
  { id: 'wish', label: 'Birthday wish' },
  { id: 'polaroid', label: 'Polaroid & note' },
  { id: 'collage', label: 'Heart collage finale' },
];

/**
 * Compact, original phone-frame loop previewing Blush Love Story with sample data.
 * Respects prefers-reduced-motion, pauses when off-screen or when the tab is hidden.
 */
export function HeroBlushLoop() {
  const shouldReduceMotion = useReducedMotion();
  const isPageVisible = usePageVisible();
  const frameRef = useRef(null);
  const inView = useInViewport(frameRef);
  const [sceneIndex, setSceneIndex] = useState(0);

  const shouldLoop = isPageVisible && inView && !shouldReduceMotion;

  useEffect(() => {
    if (!shouldLoop) return;
    const timer = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % SCENES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [shouldLoop]);

  const activeScene = SCENES[sceneIndex];

  return (
    <div
      ref={frameRef}
      className="mx-auto w-full max-w-[268px] sm:max-w-[288px]"
      aria-label="Preview of the Blush Love Story surprise design"
    >
      {/* Phone bezel */}
      <div className="relative rounded-[34px] border-[6px] border-[#221b16] bg-[#221b16] p-1 shadow-[0_24px_60px_rgba(34,27,22,0.16)]">
        {/* Top notch */}
        <div
          aria-hidden="true"
          className="mx-auto mb-1.5 h-3.5 w-20 rounded-full bg-[#362c25]"
        />

        {/* Screen */}
        <div
          className="relative flex h-[390px] w-full flex-col justify-between overflow-hidden rounded-[24px] p-4"
          style={{
            background: 'linear-gradient(165deg, #fdf6ef 0%, #fae7ec 55%, #f6d7df 100%)',
            color: '#3b2428',
          }}
        >
          {/* Minimal status header inside phone */}
          <div className="relative z-10 flex items-center justify-between text-[10px] font-medium text-[#7a585e]">
            <span>Blush Love Story</span>
            <span>Sample preview</span>
          </div>

          {/* Animated scene stage */}
          <div className="relative my-auto flex min-h-[270px] flex-col items-center justify-center">
            <AnimatePresence mode="wait">
              {activeScene.id === 'envelope' ? (
                <motion.div
                  key="envelope"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.96 }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.42 }}
                  className="flex w-full flex-col items-center text-center"
                >
                  <p className="text-[11px] font-medium text-[#7a585e]">
                    Psst… someone made you something
                  </p>
                  <p className="mt-1 font-script text-4xl font-semibold leading-none text-[#b8324f]">
                    To Maya
                  </p>

                  {/* Original inline SVG envelope with wax heart seal */}
                  <motion.div
                    animate={shouldLoop ? { rotate: [-1.6, 1.6, -1.6] } : { rotate: 0 }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative mt-6 w-[200px]"
                  >
                    <svg viewBox="0 0 220 144" className="h-auto w-full drop-shadow-md" aria-hidden="true">
                      <rect
                        x="4"
                        y="6"
                        width="212"
                        height="132"
                        rx="12"
                        fill="#fffaf5"
                        stroke="#e3c3ca"
                        strokeWidth="3"
                      />
                      <path
                        d="M6 12 L110 82 L214 12"
                        fill="#f8e3e8"
                        stroke="#e3c3ca"
                        strokeWidth="3"
                        strokeLinejoin="round"
                      />
                      <circle cx="110" cy="78" r="20" fill="#b8324f" />
                      <path
                        d="M110 87 C101 80 99 73 104 69 C107 67 110 70 110 71 C110 70 113 67 116 69 C121 73 119 80 110 87 Z"
                        fill="#fffaf5"
                      />
                    </svg>
                  </motion.div>

                  <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#e3c3ca] bg-[#fffaf5] px-3.5 py-1.5 text-[11px] font-medium text-[#b8324f]">
                    <Heart className="h-3 w-3 fill-[#b8324f]" aria-hidden="true" />
                    Hold seal to open
                  </span>
                </motion.div>
              ) : null}

              {activeScene.id === 'wish' ? (
                <motion.div
                  key="wish"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.03 }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.42 }}
                  className="relative flex w-full flex-col items-center text-center"
                >
                  <motion.div
                    aria-hidden="true"
                    animate={shouldLoop ? { y: [-4, 5, -4] } : { y: 0 }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="mb-3 flex gap-3 text-[#d96b85]"
                  >
                    <Heart className="h-4 w-4 fill-[#f3a8b8]" />
                    <Sparkles className="h-4 w-4 text-[#b8324f]" />
                    <Heart className="h-4 w-4 fill-[#d96b85]" />
                  </motion.div>

                  <p className="text-[11px] uppercase tracking-[0.2em] text-[#7a585e]">
                    Happy Birthday
                  </p>
                  <p className="mt-1 font-script text-5xl font-semibold leading-none text-[#b8324f]">
                    Maya!
                  </p>

                  {/* Mini tilted Polaroid preview */}
                  <div className="relative mt-5 w-36 -rotate-3 rounded-[3px] border border-[#e7cbd0] bg-[#fffdf9] p-1.5 pb-4 shadow-md">
                    <span
                      aria-hidden="true"
                      className="absolute -top-2 left-1/2 h-3 w-12 -translate-x-1/2 rotate-2 rounded-[2px]"
                      style={{
                        background:
                          'repeating-linear-gradient(45deg, rgba(244,193,205,0.92) 0px, rgba(244,193,205,0.92) 4px, rgba(255,244,246,0.92) 4px, rgba(255,244,246,0.92) 8px)',
                      }}
                    />
                    <svg viewBox="0 0 120 90" className="w-full rounded-[2px]" aria-hidden="true">
                      <rect width="120" height="90" fill="#f9d8df" />
                      <circle cx="88" cy="24" r="14" fill="#fff2d6" />
                      <path d="M0 64 Q35 42 66 64 T120 58 L120 90 L0 90 Z" fill="#e59aaa" />
                      <path d="M0 74 Q42 58 84 74 T120 68 L120 90 L0 90 Z" fill="#c9687e" />
                    </svg>
                    <p className="mt-1.5 font-script text-sm text-[#3b2428]">Our sunset walk</p>
                  </div>
                </motion.div>
              ) : null}

              {activeScene.id === 'polaroid' ? (
                <motion.div
                  key="polaroid"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.42 }}
                  className="flex w-full flex-col items-center gap-3.5 text-center"
                >
                  <div className="relative w-full rotate-1 rounded-2xl border border-[#e7cbd0] bg-[#fffaf5] p-4 shadow-sm">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#b8324f]">
                      Reason #1
                    </p>
                    <p className="mt-1.5 font-script text-2xl font-semibold leading-snug text-[#3b2428]">
                      You remember the tiny details I forget I even mentioned.
                    </p>
                  </div>

                  <div className="w-full -rotate-1 rounded-2xl border border-[#e7cbd0] bg-[#fffaf5] px-4 py-3 text-left shadow-sm">
                    <p className="font-script text-lg text-[#b8324f]">Dear Maya,</p>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#5e4146]">
                      Thank you for turning ordinary evenings into my favourite memories…
                    </p>
                  </div>
                </motion.div>
              ) : null}

              {activeScene.id === 'collage' ? (
                <motion.div
                  key="collage"
                  initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: shouldReduceMotion ? 0.01 : 0.42 }}
                  className="flex w-full flex-col items-center text-center"
                >
                  {/* Original geometric heart collage */}
                  <motion.svg
                    viewBox="0 0 180 160"
                    className="h-36 w-40"
                    aria-hidden="true"
                    animate={shouldLoop ? { scale: [1, 1.05, 1] } : { scale: 1 }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    {[
                      { x: 42, y: 34, c: '#f3a8b8', r: -8 },
                      { x: 108, y: 34, c: '#e5869b', r: 8 },
                      { x: 24, y: 68, c: '#d96b85', r: -6 },
                      { x: 64, y: 66, c: '#fffaf5', r: 4 },
                      { x: 102, y: 66, c: '#f6cbd5', r: -4 },
                      { x: 126, y: 68, c: '#b8324f', r: 6 },
                      { x: 44, y: 102, c: '#e5869b', r: -5 },
                      { x: 84, y: 102, c: '#d96b85', r: 6 },
                      { x: 64, y: 126, c: '#b8324f', r: 0 },
                    ].map((tile, i) => (
                      <rect
                        key={i}
                        x={tile.x}
                        y={tile.y}
                        width="32"
                        height="26"
                        rx="3"
                        fill={tile.c}
                        stroke="#fffaf5"
                        strokeWidth="2.5"
                        transform={`rotate(${tile.r} ${tile.x + 16} ${tile.y + 13})`}
                      />
                    ))}
                  </motion.svg>

                  <p className="mt-2 font-script text-3xl font-semibold text-[#b8324f]">
                    I love you
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#7a585e]">
                    Up to 10 photos in the beating heart
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {/* Interactive scene dots (also lets reduced-motion users browse) */}
          <div className="relative z-10 flex items-center justify-center gap-2 pt-2">
            {SCENES.map((scene, idx) => {
              const active = idx === sceneIndex;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => setSceneIndex(idx)}
                  aria-label={`Show preview step: ${scene.label}`}
                  aria-pressed={active}
                  className={`h-2 rounded-full transition-all ${
                    active ? 'w-6 bg-[#b8324f]' : 'w-2 bg-[#d8aeb7] hover:bg-[#c58996]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}