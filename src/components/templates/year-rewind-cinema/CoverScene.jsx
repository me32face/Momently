'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FastForward, RotateCcw } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';
import { getRelationEyebrow } from '@/lib/designs/yearRewindCopy';
import { MONTHS_REVERSE } from '@/components/templates/year-rewind-cinema/cinemaLooks';
import { CinemaSkyBackground } from '@/components/templates/year-rewind-cinema/SkylineAndSky';

const HOLD_DURATION_MS = 1500;
const TICK_MARK_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

/**
 * Scene 1: Full-screen starry dusk cover over city-and-palm silhouette.
 * Large frosted glass clock showing 11:59 with a ticking second hand.
 * Hold "Hold to rewind 2026" for 1.5s (or quick tap / Enter / Space):
 * hand spins backwards, stars streak, and months flash Dec -> Jan.
 */
export function CoverScene({
  look,
  recipientType = 'partner',
  recipientRelation = '',
  recipientName = 'Friend',
  onComplete,
  onSkip,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isPageVisible = usePageVisible();
  const sectionRef = useRef(null);
  const inView = useInViewport(sectionRef);
  const runAmbient = isPageVisible && inView && !shouldReduceMotion;

  const [isHolding, setIsHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0); // 0..1
  const [autoRewinding, setAutoRewinding] = useState(false);
  const [monthIndex, setMonthIndex] = useState(0);
  const [secondAngle, setSecondAngle] = useState(0);
  const [completed, setCompleted] = useState(false);

  const holdRafRef = useRef(0);
  const holdStartRef = useRef(0);
  const finishTimerRef = useRef(0);
  const pointerDownTimeRef = useRef(0);

  const rewinding = (isHolding || autoRewinding) && !completed;
  const relationEyebrow = getRelationEyebrow(recipientType, recipientRelation);

  // Subtle ticking second hand when idle
  useEffect(() => {
    if (!runAmbient || rewinding || completed) return undefined;
    const timer = window.setInterval(() => {
      setSecondAngle((prev) => (prev + 6) % 360);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [runAmbient, rewinding, completed]);

  // Rapid month flash Dec -> Jan while rewinding
  useEffect(() => {
    if (!rewinding || shouldReduceMotion) return undefined;
    const interval = window.setInterval(() => {
      setMonthIndex((prev) => (prev + 1) % MONTHS_REVERSE.length);
    }, Math.floor(HOLD_DURATION_MS / MONTHS_REVERSE.length));
    return () => window.clearInterval(interval);
  }, [rewinding, shouldReduceMotion]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
      const timerId = finishTimerRef.current;
      if (timerId) window.clearTimeout(timerId);
    };
  }, []);

  function finishRewind() {
    if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    setIsHolding(false);
    setAutoRewinding(false);
    setHoldProgress(1);
    setMonthIndex(MONTHS_REVERSE.length - 1); // Jan
    setCompleted(true);
    finishTimerRef.current = window.setTimeout(() => {
      onComplete?.();
    }, shouldReduceMotion ? 80 : 420);
  }

  function startHold() {
    if (completed || autoRewinding) return;
    if (shouldReduceMotion) {
      finishRewind();
      return;
    }
    pointerDownTimeRef.current = Date.now();
    setIsHolding(true);
    setMonthIndex(0);
    holdStartRef.current = performance.now();

    function step(now) {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setHoldProgress(pct);
      setSecondAngle(-pct * 1080);

      if (pct >= 1) {
        finishRewind();
        return;
      }
      holdRafRef.current = requestAnimationFrame(step);
    }

    holdRafRef.current = requestAnimationFrame(step);
  }

  function cancelOrTapHold() {
    if (!isHolding || completed) return;
    if (holdRafRef.current) cancelAnimationFrame(holdRafRef.current);
    setIsHolding(false);

    const heldMs = Date.now() - pointerDownTimeRef.current;
    // Quick tap fallback: automatically play the 1.5s rewind animation
    if (heldMs < 320 && !autoRewinding) {
      setAutoRewinding(true);
      const start = performance.now();
      function autoStep(now) {
        const pct = Math.min(1, (now - start) / HOLD_DURATION_MS);
        setHoldProgress(pct);
        setSecondAngle(-pct * 1080);
        if (pct >= 1) {
          finishRewind();
          return;
        }
        holdRafRef.current = requestAnimationFrame(autoStep);
      }
      holdRafRef.current = requestAnimationFrame(autoStep);
      return;
    }

    if (holdProgress < 1) {
      setHoldProgress(0);
      setMonthIndex(0);
      setSecondAngle(0);
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (completed || autoRewinding || isHolding) return;
      if (shouldReduceMotion) {
        finishRewind();
        return;
      }
      setAutoRewinding(true);
      const start = performance.now();
      function autoStep(now) {
        const pct = Math.min(1, (now - start) / HOLD_DURATION_MS);
        setHoldProgress(pct);
        setSecondAngle(-pct * 1080);
        if (pct >= 1) {
          finishRewind();
          return;
        }
        holdRafRef.current = requestAnimationFrame(autoStep);
      }
      holdRafRef.current = requestAnimationFrame(autoStep);
    }
  }

  // Clock hands: 11:59 baseline, spinning backwards smoothly during rewind
  const minuteRotation = rewinding || completed ? -6 - holdProgress * 720 : -6;
  const hourRotation = rewinding || completed ? -5 - holdProgress * 90 : -5;

  return (
    <section
      ref={sectionRef}
      aria-label="New Year Night Cover"
      className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-5 pb-28 pt-16 text-center"
      style={{ background: look.skyCover, color: look.text }}
    >
      <CinemaSkyBackground look={look} animate={runAmbient} rewinding={rewinding} variant="cover" />

      {/* Skip button */}
      {onSkip ? (
        <button
          type="button"
          onClick={onSkip}
          className="absolute right-4 top-4 z-30 inline-flex min-h-[40px] items-center gap-1 rounded-full border px-3.5 text-xs font-medium backdrop-blur-sm transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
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

      <div className="relative z-20 flex w-full max-w-[420px] flex-col items-center">
        {/* Eyebrow */}
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.24em]"
          style={{ color: look.accent }}
        >
          {relationEyebrow} · New Year&apos;s Eve
        </p>

        {/* Handwritten name */}
        <h1 className="mt-2 max-w-full break-words font-script text-5xl font-semibold leading-tight sm:text-6xl">
          For {recipientName}
        </h1>

        {/* Flashing month badge while rewinding */}
        <div className="mt-2 flex h-7 items-center justify-center">
          {rewinding || completed ? (
            <motion.span
              key={monthIndex}
              initial={shouldReduceMotion ? { opacity: 1 } : { scale: 0.78, opacity: 0.4 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.11 }}
              className="rounded-full border px-3 py-0.5 text-xs font-bold uppercase tracking-[0.22em]"
              style={{
                backgroundColor: look.glassBg,
                borderColor: look.accent,
                color: look.accent,
              }}
            >
              {MONTHS_REVERSE[monthIndex]} 2026
            </motion.span>
          ) : (
            <span className="text-xs tracking-[0.18em]" style={{ color: look.muted }}>
              Last minute of 2026
            </span>
          )}
        </div>

        {/* Large frosted glass clock showing 11:59 */}
        <div
          className="relative mt-5 flex h-52 w-52 items-center justify-center rounded-full border backdrop-blur-md sm:h-60 sm:w-60"
          style={{
            background: look.glassBg,
            borderColor: look.glassBorder,
            boxShadow: `0 20px 60px rgba(0,0,0,0.35), inset 0 0 30px rgba(255,255,255,0.08), 0 0 42px ${look.accent}28`,
          }}
        >
          {/* SVG glass dial */}
          <svg viewBox="0 0 220 220" className="h-full w-full p-2" aria-label="Clock showing 11:59">
            {/* Inner subtle ring */}
            <circle cx="110" cy="110" r="96" fill="none" stroke={look.glassBorder} strokeWidth="1" opacity="0.5" />

            {/* Tick marks */}
            {TICK_MARK_ANGLES.map((deg, idx) => (
              <line
                key={deg}
                x1="110"
                y1={idx % 3 === 0 ? '20' : '24'}
                x2="110"
                y2={idx % 3 === 0 ? '34' : '31'}
                stroke={idx % 3 === 0 ? look.accent : look.text}
                strokeWidth={idx % 3 === 0 ? '3' : '1.6'}
                strokeLinecap="round"
                opacity={idx % 3 === 0 ? 0.95 : 0.5}
                transform={`rotate(${deg} 110 110)`}
              />
            ))}

            {/* 11:59 digital micro readout inside lower dial */}
            <text
              x="110"
              y="152"
              textAnchor="middle"
              fill={look.accent}
              fontSize="16"
              fontWeight="600"
              letterSpacing="2"
              fontFamily="var(--font-jakarta), sans-serif"
            >
              11:59
            </text>

            {/* Hour hand */}
            <line
              x1="110"
              y1="110"
              x2="110"
              y2="64"
              stroke={look.text}
              strokeWidth="4.5"
              strokeLinecap="round"
              transform={`rotate(${hourRotation} 110 110)`}
            />

            {/* Minute hand */}
            <line
              x1="110"
              y1="110"
              x2="110"
              y2="40"
              stroke={look.text}
              strokeWidth="3.2"
              strokeLinecap="round"
              transform={`rotate(${minuteRotation} 110 110)`}
            />

            {/* Ticking second hand */}
            <line
              x1="110"
              y1="122"
              x2="110"
              y2="34"
              stroke={look.accentStrong}
              strokeWidth="2"
              strokeLinecap="round"
              transform={`rotate(${secondAngle} 110 110)`}
            />

            {/* Center pin */}
            <circle cx="110" cy="110" r="6" fill={look.accent} />
            <circle cx="110" cy="110" r="2.5" fill={look.accentContrast} />
          </svg>

          {/* Glass specular arc */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-6 top-4 h-12 w-24 -rotate-18 rounded-full bg-white/10 blur-md"
          />
        </div>

        {/* Hold-to-rewind button with smooth progress fill */}
        <div className="mt-7 flex flex-col items-center gap-2">
          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={cancelOrTapHold}
            onPointerLeave={cancelOrTapHold}
            onPointerCancel={cancelOrTapHold}
            onKeyDown={handleKeyDown}
            aria-label="Hold for 1.5 seconds or tap to rewind 2026"
            className="relative inline-flex min-h-[52px] min-w-[238px] select-none items-center justify-center overflow-hidden rounded-full border px-7 py-3 text-sm font-semibold shadow-lg transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4"
            style={{
              backgroundColor: look.glassBg,
              borderColor: look.accent,
              color: look.text,
              outlineColor: look.accent,
              touchAction: 'none',
            }}
          >
            {/* Progress fill bar */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 transition-[width] duration-75"
              style={{
                width: `${Math.round(holdProgress * 100)}%`,
                backgroundColor: look.accent,
                opacity: 0.42,
              }}
            />

            <span className="relative z-10 inline-flex items-center gap-2">
              <RotateCcw
                className={`h-4 w-4 ${rewinding && !shouldReduceMotion ? 'animate-spin' : ''}`}
                style={{ animationDirection: 'reverse' }}
                aria-hidden="true"
              />
              {completed
                ? 'Rewound to Jan 2026!'
                : rewinding
                  ? 'Rewinding 2026…'
                  : 'Hold to rewind 2026'}
            </span>
          </button>

          <p className="text-[11px]" style={{ color: look.muted }}>
            Hold 1.5s, tap, or press Enter
          </p>
        </div>
      </div>
    </section>
  );
}