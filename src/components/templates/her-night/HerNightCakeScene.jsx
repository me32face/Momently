'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { HerNightFireworksCanvas } from '@/components/templates/her-night/HerNightFireworksCanvas';
import { SceneSplitStage } from '@/components/templates/her-night/ScenePhotoLayout';

const HOLD_MS = 1200;

/**
 * Scene 9 — Make a wish:
 * Intimate cake glowing softly in the dark with 3 flickering candles.
 * Press and hold to blow them out (quick tap & Enter/Space also work!).
 * Screen dims to dark for 1 second -> smoke curls rise -> rose & gold fireworks burst.
 * Uses SceneSplitStage so any featured photo stays large and never overlaps the cake.
 */
export function Scene9MakeAWish({
  wishPrompt = 'Make a wish…',
  wishDoneText = 'May every quiet wish come true.',
  photos = [],
  paused = false,
  isVisible = true,
  embedded = false,
  onBlackoutChange,
  onOpenPhoto,
  onDone,
}) {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef(null);

  // 'lit' | 'blackout' | 'celebrating'
  const [stage, setStage] = useState('lit');
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const rafRef = useRef(0);
  const timersRef = useRef([]);
  const downTimeRef = useRef(0);
  const hasPhotos = photos.length > 0;

  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      timersRef.current.forEach((id) => window.clearTimeout(id));
      onBlackoutChange?.(false);
    };
  }, [onBlackoutChange]);

  // After blowing out the candles and fireworks play for ~5s, move to the ending automatically.
  useEffect(() => {
    if (stage !== 'celebrating' || !onDone || paused || !isVisible) return undefined;
    const t = window.setTimeout(() => onDone(), 5200);
    return () => window.clearTimeout(t);
  }, [stage, onDone, paused, isVisible]);

  function triggerBlowOut() {
    if (stage !== 'lit') return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setHolding(false);
    setProgress(1);

    if (shouldReduceMotion) {
      setStage('celebrating');
      return;
    }

    setStage('blackout');
    onBlackoutChange?.(true);

    timersRef.current.push(
      window.setTimeout(() => {
        onBlackoutChange?.(false);
        setStage('celebrating');

        const bursts = [
          { ms: 60, fn: () => canvasRef.current?.launch(0.28, 0.3) },
          { ms: 340, fn: () => canvasRef.current?.launch(0.72, 0.28) },
          { ms: 720, fn: () => canvasRef.current?.launch(0.5, 0.22) },
          { ms: 1600, fn: () => canvasRef.current?.launch(0.32, 0.35) },
          { ms: 2200, fn: () => canvasRef.current?.launch(0.68, 0.3) },
        ];
        for (const b of bursts) {
          timersRef.current.push(window.setTimeout(b.fn, b.ms));
        }
      }, 1000)
    );
  }

  function startHold() {
    if (stage !== 'lit') return;
    downTimeRef.current = Date.now();
    if (shouldReduceMotion) {
      triggerBlowOut();
      return;
    }
    setHolding(true);
    const start = performance.now();

    function step(now) {
      const pct = Math.min(1, (now - start) / HOLD_MS);
      setProgress(pct);
      if (pct >= 1) {
        triggerBlowOut();
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    }
    rafRef.current = requestAnimationFrame(step);
  }

  function releaseHold() {
    if (!holding || stage !== 'lit') return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setHolding(false);

    if (Date.now() - downTimeRef.current < 320) {
      triggerBlowOut();
      return;
    }
    setProgress(0);
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (stage === 'lit') triggerBlowOut();
    }
  }

  function handleReplay() {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    canvasRef.current?.clear();
    onBlackoutChange?.(false);
    setProgress(0);
    setStage('lit');
  }

  function handleSkyTap(event) {
    if (stage !== 'celebrating' || shouldReduceMotion) return;
    if (event.target.closest('button')) return;
    canvasRef.current?.launchAt(event.clientX, event.clientY);
  }

  return (
    <div className={`relative ${embedded ? 'h-full' : 'h-dvh'} w-full overflow-hidden`}>
      <HerNightFireworksCanvas
        ref={canvasRef}
        active={stage === 'celebrating'}
        isVisible={isVisible}
      />

      {shouldReduceMotion && stage === 'celebrating' ? (
        <svg
          viewBox="0 0 360 180"
          className="pointer-events-none absolute left-1/2 top-12 w-full max-w-sm -translate-x-1/2 opacity-90"
          fill="none"
          aria-hidden="true"
        >
          {[
            { cx: 88, cy: 64, c: '#e9c98c' },
            { cx: 272, cy: 60, c: '#e58fa8' },
            { cx: 180, cy: 38, c: '#fbf6f1' },
          ].map((b, i) => (
            <g key={i}>
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                return (
                  <line
                    key={deg}
                    x1={b.cx + Math.cos(rad) * 8}
                    y1={b.cy + Math.sin(rad) * 8}
                    x2={b.cx + Math.cos(rad) * 28}
                    y2={b.cy + Math.sin(rad) * 28}
                    stroke={b.c}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ))}
        </svg>
      ) : null}

      <SceneSplitStage
        ariaLabel="Make a birthday wish"
        photos={photos}
        paused={paused}
        dim={stage === 'blackout'}
        isVisible={isVisible}
        compact
        holdLast
        onOpenPhoto={onOpenPhoto}
        onClick={handleSkyTap}
        className={stage === 'celebrating' && !shouldReduceMotion ? 'cursor-pointer' : ''}
      >
        <div className="relative z-30 flex flex-col items-center">
          {stage !== 'celebrating' ? (
            <motion.p
              animate={{ opacity: stage === 'blackout' ? 0 : 1 }}
              transition={{ duration: 0.4 }}
              className={`font-display italic text-[#e9c98c] ${
                hasPhotos ? 'mb-1.5 text-2xl sm:text-3xl' : 'mb-4 text-3xl sm:text-4xl'
              }`}
            >
              {wishPrompt}
            </motion.p>
          ) : (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className={`font-display italic text-[#e9c98c] ${
                hasPhotos ? 'mb-1.5 text-2xl sm:text-3xl' : 'mb-4 text-3xl sm:text-4xl'
              }`}
            >
              {wishDoneText}
            </motion.p>
          )}

          <button
            type="button"
            onPointerDown={startHold}
            onPointerUp={releaseHold}
            onPointerLeave={() => {
              if (holding) releaseHold();
            }}
            onKeyDown={handleKeyDown}
            disabled={stage !== 'lit'}
            aria-label={
              stage === 'lit'
                ? 'Press and hold or tap to blow out the candles'
                : 'Candles blown out'
            }
            className={`relative flex flex-col items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e9c98c] disabled:cursor-default ${
              hasPhotos ? 'p-2' : 'p-4'
            }`}
          >
            <motion.span
              aria-hidden="true"
              animate={{
                opacity: stage === 'lit' ? 0.55 : 0,
                scale: stage === 'lit' ? 1 : 0.7,
              }}
              transition={{ duration: 0.45 }}
              className="pointer-events-none absolute top-0 h-36 w-36 rounded-full blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(233,201,140,0.65) 0%, rgba(229,143,168,0.22) 55%, transparent 78%)',
              }}
            />

            <svg
              viewBox="0 0 220 190"
              className={`relative z-10 ${
                hasPhotos ? 'h-32 w-40 sm:h-36 sm:w-44' : 'h-44 w-52 sm:h-48 sm:w-56'
              }`}
              fill="none"
              aria-hidden="true"
            >
              {[74, 110, 146].map((x, idx) => (
                <g key={x}>
                  <rect x={x - 3.5} y={56} width={7} height={36} rx="2" fill="#fbf6f1" />
                  <line x1={x} y1={50} x2={x} y2={56} stroke="#3d2c36" strokeWidth="1.6" />

                  {stage === 'lit' ? (
                    <motion.path
                      d={`M${x} 28 C${x + 7} 39, ${x + 6} 50, ${x} 51 C${x - 6} 50, ${x - 7} 39, ${x} 28 Z`}
                      fill="#f7dc94"
                      style={{ transformOrigin: `${x}px 50px` }}
                      animate={
                        shouldReduceMotion || !isVisible
                          ? { scaleY: 1 }
                          : {
                              scaleY: [1, 1.15, 0.92, 1.08, 1],
                              rotate: [-2, 2, -1.5, 1.5, -2],
                            }
                      }
                      transition={{
                        duration: 0.85 + idx * 0.14,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  ) : null}

                  {stage !== 'lit' && !shouldReduceMotion ? (
                    <motion.path
                      d={`M${x} 48 C${x - 7} 36, ${x + 8} 22, ${x - 2} 8`}
                      stroke="#fbf6f1"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      initial={{ opacity: 0.55, y: 0 }}
                      animate={{ opacity: 0, y: -26 }}
                      transition={{ duration: 1.9, delay: idx * 0.14, ease: 'easeOut' }}
                    />
                  ) : null}
                </g>
              ))}

              <rect x="46" y="92" width="128" height="34" rx="10" fill="#f3e6e2" fillOpacity="0.92" />
              <path d="M46 102 Q66 116 86 102 Q108 116 130 102 Q152 116 174 102 V92 H46 Z" fill="#fbf6f1" />
              <rect x="30" y="126" width="160" height="40" rx="12" fill="#e5c8d2" fillOpacity="0.88" />
              <path d="M30 136 Q58 152 86 136 Q114 152 142 136 Q168 152 190 136 V126 H30 Z" fill="#f5dce4" />
              <ellipse cx="110" cy="170" rx="92" ry="8" fill="#e9c98c" fillOpacity="0.45" />
            </svg>
          </button>

          {stage === 'lit' ? (
            <div className="mt-1.5 flex flex-col items-center gap-1.5">
              {holding ? (
                <div className="h-1 w-32 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-[#e9c98c] transition-[width] duration-75"
                    style={{ width: `${Math.round(progress * 100)}%` }}
                  />
                </div>
              ) : null}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: showHint || holding ? 0.78 : 0 }}
                transition={{ duration: 0.7 }}
                className="text-xs uppercase tracking-[0.2em] text-[#e9c98c]"
              >
                {holding ? 'Blowing out…' : 'Hold to blow out (or tap)'}
              </motion.p>
            </div>
          ) : stage === 'celebrating' ? (
            <div className="mt-2.5 flex flex-col items-center gap-2">
              {onDone ? (
                <button
                  type="button"
                  onClick={onDone}
                  className="inline-flex min-h-[42px] items-center rounded-full border border-[#e9c98c]/65 bg-[#160a26]/65 px-7 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#e9c98c] backdrop-blur-xs hover:bg-[#3d1d5c]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c]"
                >
                  Continue
                </button>
              ) : null}
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex min-h-[32px] items-center gap-1 px-2 text-[11px] text-[#fbf6f1]/60 underline decoration-[#fbf6f1]/30 underline-offset-4 transition-colors hover:text-[#e9c98c] focus-visible:outline-2 focus-visible:outline-[#e9c98c]"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Light again
              </button>
            </div>
          ) : null}
        </div>
      </SceneSplitStage>
    </div>
  );
}
