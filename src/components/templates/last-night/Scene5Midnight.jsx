'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FastForward, RotateCcw, Sparkles } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';
import { MidnightFireworksCanvas } from '@/components/templates/year-rewind-cinema/MidnightFireworksCanvas';

/**
 * Version-specific Midnight showpiece art:
 * - Partner: two sparkler trails drawing a luminous rose-gold heart
 * - Best friend: twin party poppers firing bursts
 * - Parents: warm golden shoreline lamps lighting up one by one
 */
function VersionMidnightAccent({ version, active }) {
  const shouldReduceMotion = useReducedMotion();
  if (!active) return null;

  if (version.id === 'partner') {
    return (
      <svg
        viewBox="0 0 260 190"
        className="pointer-events-none absolute left-1/2 top-16 z-20 h-44 w-60 -translate-x-1/2"
        fill="none"
        aria-hidden="true"
      >
        <motion.path
          d="M130 162 C 122 146, 36 106, 36 60 C 36 30, 62 14, 88 14 C 110 14, 124 28, 130 42"
          stroke={version.accent}
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, ease: 'easeInOut' }}
          style={{ filter: `drop-shadow(0 0 8px ${version.accent})` }}
        />
        <motion.path
          d="M130 162 C 138 146, 224 106, 224 60 C 224 30, 198 14, 172 14 C 150 14, 136 28, 130 42"
          stroke={version.accent}
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.8, ease: 'easeInOut' }}
          style={{ filter: `drop-shadow(0 0 8px ${version.accent})` }}
        />
      </svg>
    );
  }

  if (version.id === 'friend') {
    return (
      <>
        <motion.svg
          aria-hidden="true"
          width="54"
          height="54"
          viewBox="0 0 56 56"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="pointer-events-none absolute bottom-24 left-4 z-30 -rotate-12"
        >
          <polygon points="6,48 24,10 44,28" fill="#ff9b54" stroke="#072226" strokeWidth="3" />
          <line x1="16" y1="30" x2="31" y2="39" stroke="#4fd1c5" strokeWidth="4" />
        </motion.svg>
        <motion.svg
          aria-hidden="true"
          width="54"
          height="54"
          viewBox="0 0 56 56"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="pointer-events-none absolute bottom-24 right-4 z-30 scale-x-[-1] -rotate-12"
        >
          <polygon points="6,48 24,10 44,28" fill="#4fd1c5" stroke="#072226" strokeWidth="3" />
          <line x1="16" y1="30" x2="31" y2="39" stroke="#ff9b54" strokeWidth="4" />
        </motion.svg>
      </>
    );
  }

  // Parents: warm golden lamps lighting up one by one along the water edge
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-[18%] z-20 flex items-center justify-center gap-6 px-4"
    >
      {[0, 1, 2, 3, 4].map((idx) => (
        <motion.span
          key={idx}
          initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0.2, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: idx * 0.22, duration: 0.5 }}
          className="block h-3.5 w-3.5 rounded-full bg-[#fff0c2]"
          style={{
            boxShadow: '0 0 18px 6px rgba(239, 196, 107, 0.85), 0 0 38px 12px rgba(217, 153, 56, 0.45)',
          }}
        />
      ))}
    </div>
  );
}

/**
 * Scene 5 — Midnight:
 * Real fireworks-poster.jpg sky + dark mirrored water reflection below.
 * 10-second countdown with Skip -> 2026 becomes 2027 -> version-specific showpiece
 * + HTML5 Canvas fireworks (max 200 particles on phones) + recipient name in sparks + tap for more.
 */
export function Scene5Midnight({ version, recipientName, revealText, embedded = false }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const sectionRef = useRef(null);
  const inView = useInViewport(sectionRef);
  const canvasRef = useRef(null);
  const intervalRef = useRef(0);
  const timersRef = useRef([]);

  // 'idle' | 'counting' | 'finale'
  const [phase, setPhase] = useState('idle');
  const [count, setCount] = useState(10);
  const [flash, setFlash] = useState(false);
  const displayReveal = revealText !== undefined ? revealText : version.midnightReveal;

  function clearTimers() {
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    intervalRef.current = 0;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }

  useEffect(() => {
    return () => clearTimers();
  }, []);

  function launchFinale() {
    clearTimers();
    setPhase('finale');
    if (shouldReduceMotion) return;

    setFlash(true);
    timersRef.current.push(window.setTimeout(() => setFlash(false), 380));

    const bursts = [
      { ms: 80, fn: () => canvasRef.current?.launchBurst(0.24, 0.28) },
      { ms: 400, fn: () => canvasRef.current?.launchBurst(0.76, 0.26) },
      { ms: 900, fn: () => canvasRef.current?.launchName() },
      { ms: 2000, fn: () => canvasRef.current?.launchBurst(0.5, 0.2) },
      { ms: 3100, fn: () => canvasRef.current?.launchBurst(0.22, 0.34) },
      { ms: 3900, fn: () => canvasRef.current?.launchBurst(0.78, 0.32) },
      { ms: 4900, fn: () => canvasRef.current?.launchName() },
    ];
    for (const b of bursts) {
      timersRef.current.push(window.setTimeout(b.fn, b.ms));
    }
  }

  function startCountdown() {
    clearTimers();
    if (shouldReduceMotion) {
      setPhase('finale');
      return;
    }
    setPhase('counting');
    setCount(10);
    let current = 10;
    intervalRef.current = window.setInterval(() => {
      current -= 1;
      if (current <= 0) {
        launchFinale();
      } else {
        setCount(current);
      }
    }, 1000);
  }

  function handleReplay() {
    clearTimers();
    canvasRef.current?.clear();
    setFlash(false);
    setCount(10);
    setPhase('idle');
  }

  function handleSkyTap(event) {
    if (phase !== 'finale' || shouldReduceMotion) return;
    if (event.target.closest('button')) return;
    canvasRef.current?.launchAt(event.clientX, event.clientY);
  }

  const canvasLook = {
    burstMode: version.burstMode,
    fireworkColors: version.fireworkColors,
  };

  return (
    <section
      ref={sectionRef}
      onClick={handleSkyTap}
      aria-label="Midnight 2027 countdown and fireworks"
      className={`relative flex flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-20 text-center ${
        embedded ? 'min-h-[540px]' : 'min-h-dvh'
      } ${
        phase === 'finale' && !shouldReduceMotion ? 'cursor-crosshair' : ''
      }`}
      style={{ color: version.text }}
    >
      {/* Real photographic fireworks sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[78%] bg-cover bg-center"
        style={{ backgroundImage: 'url(/assets/newyear/fireworks-poster.jpg)' }}
      />

      {/* Mirrored blurred water reflection strip at bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%] overflow-hidden"
      >
        <div
          className="h-full w-full scale-y-[-1] bg-cover bg-center opacity-45 blur-[6px]"
          style={{ backgroundImage: 'url(/assets/newyear/fireworks-poster.jpg)' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, ${version.reflectionTint} 0%, rgba(4,8,14,0.88) 100%)`,
          }}
        />
      </div>

      {/* Subtle version night gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: version.midnightOverlay }}
      />

      {/* Reused HTML5 Canvas fireworks (capped at 200 particles on phones) */}
      <MidnightFireworksCanvas
        ref={canvasRef}
        look={canvasLook}
        recipientName={recipientName}
        active={phase === 'finale'}
        isVisible={isVisible}
        inView={inView}
      />

      {/* Version-specific midnight accent */}
      <VersionMidnightAccent version={version} active={phase === 'finale'} />

      {/* Brief light flash at midnight */}
      <AnimatePresence>
        {flash && !shouldReduceMotion ? (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42 }}
            style={{ backgroundColor: version.flashColor }}
            className="pointer-events-none absolute inset-0 z-30"
          />
        ) : null}
      </AnimatePresence>

      {/* Skip countdown button */}
      {phase === 'counting' ? (
        <button
          type="button"
          onClick={launchFinale}
          className="absolute right-4 top-20 z-40 inline-flex min-h-[40px] items-center gap-1 rounded-full border border-white/30 bg-black/45 px-3.5 text-xs font-medium text-white hover:bg-black/65"
        >
          Skip countdown
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      <div className="relative z-30 flex w-full max-w-[440px] flex-col items-center">
        {phase === 'idle' ? (
          <div className="flex flex-col items-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em]" style={{ color: version.accent }}>
              Midnight by the water
            </p>
            <p className="mt-3 font-display text-7xl font-bold leading-none">2026</p>
            <p className="mt-3 max-w-xs text-sm" style={{ color: version.muted }}>
              {version.midnightSubtitle}
            </p>
            <button
              type="button"
              onClick={startCountdown}
              className="mt-8 inline-flex min-h-[52px] items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold shadow-xl transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              style={{ backgroundColor: version.accent, color: version.accentContrast }}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Start 10-second countdown
            </button>
          </div>
        ) : null}

        {phase === 'counting' ? (
          <div aria-live="assertive" className="flex flex-col items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={count}
                initial={{ scale: 1.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.7, opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="flex h-40 w-40 items-center justify-center rounded-full border backdrop-blur-xs"
                style={{
                  borderColor: version.accent,
                  backgroundColor: 'rgba(0,0,0,0.45)',
                  boxShadow: `0 0 50px ${version.accent}55`,
                }}
              >
                <span className="font-display text-8xl font-bold leading-none" style={{ color: version.accent }}>
                  {count}
                </span>
              </motion.div>
            </AnimatePresence>
            <p className="mt-5 text-xs uppercase tracking-[0.22em]" style={{ color: version.muted }}>
              seconds to 2027
            </p>
          </div>
        ) : null}

        {phase === 'finale' ? (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, rotateX: -70, y: 20 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ perspective: 900 }}
            className="mt-24 flex flex-col items-center sm:mt-28"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.26em]" style={{ color: version.accent }}>
              Happy New Year
            </p>
            <h2
              className="mt-1 font-display text-7xl font-bold leading-none sm:text-8xl"
              style={{ textShadow: `0 0 38px ${version.accent}80` }}
            >
              2027
            </h2>
            <p className="mt-2 max-w-full break-words font-script text-4xl" style={{ color: version.accent }}>
              {recipientName}
            </p>
            {displayReveal?.trim() ? (
              <p className="mt-3 max-w-sm break-words text-sm leading-relaxed sm:text-base">
                {displayReveal}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {!shouldReduceMotion ? (
                <button
                  type="button"
                  onClick={() =>
                    canvasRef.current?.launchBurst(
                      0.25 + Math.random() * 0.5,
                      0.18 + Math.random() * 0.25
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
                  style={{ backgroundColor: version.accent, color: version.accentContrast }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Launch firework
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/30 bg-black/40 px-4 py-2 text-xs font-semibold text-white hover:bg-black/60"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Replay
              </button>
            </div>
            {!shouldReduceMotion ? (
              <p className="mt-3 text-[11px]" style={{ color: version.muted }}>
                Tap anywhere in the sky for more
              </p>
            ) : null}
          </motion.div>
        ) : null}
      </div>
    </section>
  );
}