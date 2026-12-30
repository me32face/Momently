'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FastForward, RotateCcw, Sparkles } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';
import { CinemaSkyBackground } from '@/components/templates/year-rewind-cinema/SkylineAndSky';
import { MidnightFireworksCanvas } from '@/components/templates/year-rewind-cinema/MidnightFireworksCanvas';

/**
 * Static illustrated fireworks SVG fallback shown when prefers-reduced-motion is enabled.
 */
function ReducedMotionFireworks({ look, recipientName }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-start pt-16">
      <svg viewBox="0 0 360 190" className="w-full max-w-[420px] opacity-90" fill="none" aria-hidden="true">
        {[
          { cx: 76, cy: 62, r: 34, c: look.fireworkColors[0] },
          { cx: 282, cy: 56, r: 38, c: look.fireworkColors[1] },
          { cx: 180, cy: 40, r: 28, c: look.fireworkColors[2] },
        ].map((burst, idx) => (
          <g key={idx}>
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <line
                  key={deg}
                  x1={burst.cx + Math.cos(rad) * 10}
                  y1={burst.cy + Math.sin(rad) * 10}
                  x2={burst.cx + Math.cos(rad) * burst.r}
                  y2={burst.cy + Math.sin(rad) * burst.r}
                  stroke={burst.c}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              );
            })}
          </g>
        ))}
        <text
          x="180"
          y="148"
          textAnchor="middle"
          fill={look.accent}
          fontSize="38"
          fontWeight="700"
          fontFamily="var(--font-cormorant), Georgia, serif"
        >
          {recipientName}
        </text>
      </svg>
    </div>
  );
}

/**
 * Scene 5: Full-screen Midnight showpiece.
 * "Count down with me" -> Giant 3, 2, 1 with pulse -> 2026 flips to 2027 + flash
 * -> ~6-second HTML5 Canvas fireworks show including a firework writing the recipient's name
 * -> Then tap anywhere in the scene to launch more fireworks.
 */
export function MidnightScene({
  look,
  recipientName = 'Friend',
  finalRevealText = 'Here is to everything waiting for us in 2027.',
  onSkip,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isPageVisible = usePageVisible();
  const sectionRef = useRef(null);
  const inView = useInViewport(sectionRef);
  const canvasRef = useRef(null);
  const timersRef = useRef([]);

  // 'idle' | 'counting' | 'show' | 'done'
  const [phase, setPhase] = useState('idle');
  const [countValue, setCountValue] = useState(3);
  const [flashActive, setFlashActive] = useState(false);

  const runAmbient = isPageVisible && inView && !shouldReduceMotion;

  function clearAllTimers() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  useEffect(() => {
    return () => clearAllTimers();
  }, []);

  function startShow() {
    clearAllTimers();
    if (shouldReduceMotion) {
      setPhase('done');
      return;
    }

    setPhase('counting');
    setCountValue(3);

    timersRef.current.push(window.setTimeout(() => setCountValue(2), 950));
    timersRef.current.push(window.setTimeout(() => setCountValue(1), 1900));

    // Midnight flip + flash + 6-second choreographed canvas fireworks show
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('show');
        setFlashActive(true);
        timersRef.current.push(window.setTimeout(() => setFlashActive(false), 380));

        // Choreographed salvo over ~6 seconds
        const schedule = [
          { ms: 60, fn: () => canvasRef.current?.launchBurst(0.24, 0.28) },
          { ms: 340, fn: () => canvasRef.current?.launchBurst(0.76, 0.26) },
          { ms: 720, fn: () => canvasRef.current?.launchName() },
          { ms: 1650, fn: () => canvasRef.current?.launchBurst(0.5, 0.22) },
          { ms: 2350, fn: () => canvasRef.current?.launchBurst(0.2, 0.36) },
          { ms: 2900, fn: () => canvasRef.current?.launchBurst(0.82, 0.34) },
          { ms: 3650, fn: () => canvasRef.current?.launchName() },
          { ms: 4450, fn: () => canvasRef.current?.launchBurst(0.32, 0.24) },
          { ms: 5050, fn: () => canvasRef.current?.launchBurst(0.68, 0.22) },
          { ms: 5700, fn: () => canvasRef.current?.launchBurst(0.5, 0.3) },
        ];
        for (const item of schedule) {
          timersRef.current.push(window.setTimeout(item.fn, item.ms));
        }

        // End of scripted show — stay interactive for taps!
        timersRef.current.push(window.setTimeout(() => setPhase('done'), 6200));
      }, 2850)
    );
  }

  function handleSkipToFinale() {
    clearAllTimers();
    setFlashActive(false);
    setPhase('done');
    if (!shouldReduceMotion) {
      window.setTimeout(() => {
        canvasRef.current?.launchName();
        canvasRef.current?.launchBurst(0.25, 0.28);
        canvasRef.current?.launchBurst(0.75, 0.28);
      }, 80);
    }
    onSkip?.();
  }

  function handleReplay() {
    clearAllTimers();
    canvasRef.current?.clear();
    setFlashActive(false);
    setPhase('idle');
    setCountValue(3);
  }

  function handleSkyTap(event) {
    if (phase !== 'show' && phase !== 'done') return;
    if (event.target.closest('button')) return;
    canvasRef.current?.launchAt(event.clientX, event.clientY);
  }

  const showFireworksActive = phase === 'show' || phase === 'done';

  return (
    <section
      ref={sectionRef}
      onClick={handleSkyTap}
      aria-label="Midnight 2027 countdown and fireworks"
      className={`relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-16 text-center ${
        showFireworksActive ? 'cursor-crosshair' : ''
      }`}
      style={{ background: look.skyMidnight, color: look.text }}
    >
      <CinemaSkyBackground look={look} animate={runAmbient} variant="midnight" />

      {/* Single HTML5 Canvas fireworks engine */}
      <MidnightFireworksCanvas
        ref={canvasRef}
        look={look}
        recipientName={recipientName}
        active={showFireworksActive}
        isVisible={isPageVisible}
        inView={inView}
      />

      {/* Reduced-motion static fireworks art */}
      {shouldReduceMotion && showFireworksActive ? (
        <ReducedMotionFireworks look={look} recipientName={recipientName} />
      ) : null}

      {/* White-gold midnight flash */}
      <AnimatePresence>
        {flashActive && !shouldReduceMotion ? (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.9 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: 'easeOut' }}
            style={{ backgroundColor: look.flashColor }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        ) : null}
      </AnimatePresence>

      {/* Skip button */}
      {phase !== 'done' ? (
        <button
          type="button"
          onClick={handleSkipToFinale}
          className="absolute right-4 top-4 z-40 inline-flex min-h-[40px] items-center gap-1 rounded-full border px-3.5 text-xs font-medium backdrop-blur-sm hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            backgroundColor: look.glassBg,
            borderColor: look.glassBorder,
            color: look.text,
            outlineColor: look.accent,
          }}
        >
          Skip
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      {/* Friend look twin party poppers at midnight */}
      {look.id === 'friend' && showFireworksActive && !shouldReduceMotion ? (
        <>
          <motion.svg
            aria-hidden="true"
            width="52"
            height="52"
            viewBox="0 0 56 56"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="pointer-events-none absolute bottom-20 left-3 z-20 -rotate-12"
          >
            <polygon points="8,48 24,10 44,28" fill="#ffe047" stroke="#071030" strokeWidth="3" />
            <line x1="17" y1="30" x2="32" y2="38" stroke="#ff4fa3" strokeWidth="4" />
          </motion.svg>
          <motion.svg
            aria-hidden="true"
            width="52"
            height="52"
            viewBox="0 0 56 56"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="pointer-events-none absolute bottom-20 right-3 z-20 scale-x-[-1] -rotate-12"
          >
            <polygon points="8,48 24,10 44,28" fill="#3cf2ff" stroke="#071030" strokeWidth="3" />
            <line x1="17" y1="30" x2="32" y2="38" stroke="#ff4fa3" strokeWidth="4" />
          </motion.svg>
        </>
      ) : null}

      <div className="relative z-30 flex w-full max-w-[440px] flex-col items-center">
        {/* Idle state */}
        {phase === 'idle' ? (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center"
          >
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.24em]"
              style={{ color: look.accent }}
            >
              It&apos;s almost midnight
            </p>
            <p className="mt-3 font-display text-6xl font-bold leading-none tracking-tight sm:text-7xl">
              2026
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed" style={{ color: look.muted }}>
              Ready to step into 2027 together?
            </p>

            <button
              type="button"
              onClick={startShow}
              className="mt-8 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-semibold shadow-xl transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4"
              style={{
                backgroundColor: look.accent,
                color: look.accentContrast,
                outlineColor: look.text,
              }}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Count down with me
            </button>
          </motion.div>
        ) : null}

        {/* Giant 3, 2, 1 pulse countdown */}
        {phase === 'counting' ? (
          <div className="relative flex flex-col items-center justify-center" aria-live="assertive">
            <AnimatePresence mode="wait">
              <motion.div
                key={countValue}
                initial={{ scale: 1.45, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.65, opacity: 0 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-44 w-44 items-center justify-center rounded-full border backdrop-blur-sm"
                style={{
                  borderColor: look.accent,
                  backgroundColor: look.glassBg,
                  boxShadow: `0 0 60px ${look.accent}55`,
                }}
              >
                <span
                  className="font-display text-8xl font-bold leading-none"
                  style={{ color: look.accent }}
                >
                  {countValue}
                </span>
              </motion.div>
            </AnimatePresence>
          </div>
        ) : null}

        {/* 2026 flips to 2027 + fireworks finale */}
        {showFireworksActive ? (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, rotateX: -75, y: 24 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 900 }}
            className="mt-20 flex flex-col items-center sm:mt-24"
          >
            <p
              className="text-xs font-semibold uppercase tracking-[0.26em]"
              style={{ color: look.accent }}
            >
              Happy New Year
            </p>
            <h2
              className="mt-1 font-display text-7xl font-bold leading-none tracking-tight sm:text-8xl"
              style={{
                color: look.text,
                textShadow: `0 0 42px ${look.accent}88`,
              }}
            >
              2027
            </h2>
            <p className="mt-3 max-w-full break-words font-script text-3xl leading-snug sm:text-4xl" style={{ color: look.accent }}>
              {recipientName}
            </p>
            <p className="mt-3 max-w-sm break-words text-sm leading-relaxed sm:text-base" style={{ color: look.text }}>
              {finalRevealText}
            </p>

            {/* Controls after fireworks launch */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
              {!shouldReduceMotion ? (
                <button
                  type="button"
                  onClick={() =>
                    canvasRef.current?.launchBurst(
                      0.25 + Math.random() * 0.5,
                      0.2 + Math.random() * 0.25
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold transition-transform active:scale-[0.97]"
                  style={{
                    backgroundColor: look.accent,
                    color: look.accentContrast,
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Launch firework
                </button>
              ) : null}

              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold backdrop-blur-sm hover:opacity-90"
                style={{
                  backgroundColor: look.glassBg,
                  borderColor: look.glassBorder,
                  color: look.text,
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Replay
              </button>
            </div>

            {!shouldReduceMotion ? (
              <p className="mt-3 text-[11px]" style={{ color: look.muted }}>
                Tap anywhere in the sky to launch more
              </p>
            ) : null}
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}