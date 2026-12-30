'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FastForward } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';

const HOLD_MS = 1500;
const LANE_BULBS = [8, 22, 36, 50, 64, 78, 92];
const CLOCK_TICKS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

const GRAIN_URL = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'>
    <filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter>
    <rect width='100%' height='100%' filter='url(#g)' opacity='0.45'/>
  </svg>`
)}`;

function StarLantern({ lit, color, size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <polygon
        points="20,2 25,14 38,14 27,22 31,35 20,27 9,35 13,22 2,14 15,14"
        fill={lit ? color : 'rgba(255,255,255,0.12)'}
        stroke={lit ? '#fff6e0' : 'rgba(255,255,255,0.3)'}
        strokeWidth="1.5"
      />
      {lit ? <circle cx="20" cy="20" r="6" fill="#fffaf0" opacity="0.85" /> : null}
    </svg>
  );
}

/**
 * Scene 1 — 11:59:
 * Real photographic starry coastal night (beach-night.jpg) with overhead strung lane lights
 * and glowing paper star lanterns created in code (zero snow!).
 * Bokeh layer, film grain, subtle camera push-in, real-looking 11:59 clock.
 * Hold "Hold to begin" (or tap / Enter / Space): lights switch on one by one.
 */
export function Scene1Opening({
  version,
  recipientName,
  headline = '',
  onComplete,
  onSkip,
  embedded = false,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const sectionRef = useRef(null);
  const inView = useInViewport(sectionRef);
  const runAmbient = isVisible && inView && !shouldReduceMotion;

  const [litCount, setLitCount] = useState(0);
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [secondAngle, setSecondAngle] = useState(0);

  const rafRef = useRef(0);
  const finishTimerRef = useRef(0);
  const downTimeRef = useRef(0);

  // Ticking second hand on the 11:59 clock
  useEffect(() => {
    if (!runAmbient || holding) return undefined;
    const t = window.setInterval(() => {
      setSecondAngle((prev) => (prev + 6) % 360);
    }, 1000);
    return () => window.clearInterval(t);
  }, [runAmbient, holding]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      const tid = finishTimerRef.current;
      if (tid) window.clearTimeout(tid);
    };
  }, []);

  function runLightSequence() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setHolding(true);

    if (shouldReduceMotion) {
      setLitCount(LANE_BULBS.length);
      setProgress(1);
      finishTimerRef.current = window.setTimeout(() => onComplete?.(), 150);
      return;
    }

    const start = performance.now();
    function step(now) {
      const pct = Math.min(1, (now - start) / HOLD_MS);
      setProgress(pct);
      setLitCount(Math.min(LANE_BULBS.length, Math.ceil(pct * LANE_BULBS.length)));
      setSecondAngle(pct * 360);
      if (pct >= 1) {
        setHolding(false);
        finishTimerRef.current = window.setTimeout(() => onComplete?.(), 420);
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    }
    rafRef.current = requestAnimationFrame(step);
  }

  function handlePointerDown() {
    if (litCount >= LANE_BULBS.length) return;
    downTimeRef.current = Date.now();
    runLightSequence();
  }

  function handlePointerUp() {
    if (!holding) return;
    // Short tap keeps auto-running cleanly; long interrupted hold resets only if barely started
    const elapsed = Date.now() - downTimeRef.current;
    if (elapsed >= 300 && progress < 0.95) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setHolding(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!holding && litCount < LANE_BULBS.length) {
        runLightSequence();
      }
    }
  }

  return (
    <section
      ref={sectionRef}
      aria-label="11:59 New Year opening"
      className={`relative flex flex-col items-center justify-center overflow-hidden px-5 pb-20 pt-24 text-center ${
        embedded ? 'min-h-[540px]' : 'min-h-dvh'
      }`}
      style={{ color: version.text }}
    >
      {/* Real photographic starry night sky with subtle slow camera push-in */}
      <motion.div
        aria-hidden="true"
        animate={runAmbient ? { scale: [1, 1.06, 1] } : { scale: 1 }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0 bg-cover bg-center will-change-transform"
        style={{ backgroundImage: 'url(/assets/newyear/beach-night.jpg)' }}
      />

      {/* Soft bokeh layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-25 mix-blend-screen"
        style={{ backgroundImage: 'url(/assets/newyear/bokeh.jpg)' }}
      />

      {/* Version colour atmosphere + subtle warm light leak */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: version.bgOverlay }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: version.accent }}
      />

      {/* Subtle film grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{ backgroundImage: `url("${GRAIN_URL}")` }}
      />

      {/* Overhead strung lane lights & Kerala-inspired paper star lanterns (switch ON one by one) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-20 h-32">
        <svg viewBox="0 0 600 96" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-24 w-full" fill="none">
          <path d="M0 10 Q300 72 600 10" stroke="rgba(255,245,220,0.45)" strokeWidth="1.6" />
        </svg>

        {LANE_BULBS.map((leftPct, idx) => {
          const isLit = idx < litCount;
          const sagY = 14 + Math.sin((idx / (LANE_BULBS.length - 1)) * Math.PI) * 42;
          return (
            <div
              key={leftPct}
              style={{ left: `${leftPct}%`, top: `${sagY}px` }}
              className="absolute -translate-x-1/2 flex flex-col items-center"
            >
              <span
                className="block h-3.5 w-2.5 rounded-b-full rounded-t-xs transition-all duration-300"
                style={{
                  backgroundColor: isLit ? version.bulbGlow : 'rgba(255,248,230,0.22)',
                  boxShadow: isLit
                    ? `0 0 18px 6px ${version.bulbGlow}, 0 0 38px 10px ${version.accent}88`
                    : 'none',
                }}
              />
              {idx === 1 || idx === 5 ? (
                <div className="mt-1.5 transition-opacity duration-300" style={{ opacity: isLit ? 1 : 0.45 }}>
                  <StarLantern lit={isLit} color={version.bulbGlow} size={26} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Skip button */}
      {onSkip ? (
        <button
          type="button"
          onClick={onSkip}
          className="absolute right-4 top-20 z-30 inline-flex min-h-[40px] items-center gap-1 rounded-full border border-white/25 bg-black/30 px-3.5 text-xs font-medium text-white/90 backdrop-blur-xs hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          Skip
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      {/* Main focal stack */}
      <div className="relative z-20 flex w-full max-w-[420px] flex-col items-center">
        {/* Real-looking analog clock showing 11:59 */}
        <div
          className="relative flex h-44 w-44 items-center justify-center rounded-full border sm:h-48 sm:w-48"
          style={{
            borderColor: 'rgba(255,246,228,0.42)',
            background: 'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.16), rgba(14,10,8,0.62) 72%)',
            boxShadow: `0 22px 48px rgba(0,0,0,0.48), inset 0 1px 16px rgba(255,255,255,0.12), 0 0 40px ${version.accent}28`,
          }}
        >
          <svg viewBox="0 0 200 200" className="h-full w-full p-2" aria-label="Clock showing 11:59">
            <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,245,220,0.28)" strokeWidth="1" />
            {CLOCK_TICKS.map((deg, i) => (
              <line
                key={deg}
                x1="100"
                y1={i % 3 === 0 ? '15' : '19'}
                x2="100"
                y2={i % 3 === 0 ? '27' : '24'}
                stroke={i % 3 === 0 ? version.accent : '#fff5e6'}
                strokeWidth={i % 3 === 0 ? '2.8' : '1.4'}
                opacity={i % 3 === 0 ? 0.95 : 0.55}
                transform={`rotate(${deg} 100 100)`}
              />
            ))}
            <text
              x="100"
              y="138"
              textAnchor="middle"
              fill={version.accent}
              fontSize="15"
              fontWeight="600"
              letterSpacing="2"
              fontFamily="var(--font-jakarta), sans-serif"
            >
              11:59
            </text>
            {/* Hour & Minute hands at 11:59 */}
            <line x1="100" y1="100" x2="100" y2="58" stroke="#fff7ec" strokeWidth="4" strokeLinecap="round" transform="rotate(-4 100 100)" />
            <line x1="100" y1="100" x2="100" y2="36" stroke="#fff7ec" strokeWidth="2.8" strokeLinecap="round" transform="rotate(-6 100 100)" />
            {/* Second hand */}
            <line x1="100" y1="112" x2="100" y2="30" stroke={version.accentStrong} strokeWidth="1.8" strokeLinecap="round" transform={`rotate(${secondAngle} 100 100)`} />
            <circle cx="100" cy="100" r="5" fill={version.accent} />
          </svg>
        </div>

        {/* Name & prompt */}
        <h1 className="mt-7 max-w-full break-words font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl">
          {recipientName},
          <span className="mt-1 block font-script text-4xl font-normal sm:text-5xl" style={{ color: version.accent }}>
            before 2026 ends…
          </span>
        </h1>
        {headline?.trim() ? (
          <p className="mt-3 max-w-xs break-words text-sm leading-relaxed" style={{ color: version.muted }}>
            {headline}
          </p>
        ) : null}

        {/* Hold to begin button */}
        <div className="mt-8 flex flex-col items-center gap-2">
          <button
            type="button"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onKeyDown={handleKeyDown}
            aria-label="Hold to begin and light up the lane"
            className="relative inline-flex min-h-[52px] min-w-[218px] select-none items-center justify-center overflow-hidden rounded-full border px-7 py-3 text-sm font-semibold shadow-xl transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{
              backgroundColor: 'rgba(12, 8, 6, 0.5)',
              borderColor: version.accent,
              color: version.text,
              outlineColor: version.accent,
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-75"
              style={{
                width: `${Math.round(progress * 100)}%`,
                backgroundColor: version.accent,
                opacity: 0.4,
              }}
            />
            <span className="relative z-10">
              {litCount >= LANE_BULBS.length
                ? 'Stepping into the night…'
                : holding
                  ? 'Lighting up the lane…'
                  : 'Hold to begin'}
            </span>
          </button>
          <p className="text-[11px]" style={{ color: version.muted }}>
            Hold, tap, or press Enter
          </p>
        </div>
      </div>
    </section>
  );
}