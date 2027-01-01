'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import {
  computePolaroidDimensions,
  useViewportSize,
} from '@/components/templates/her-night/ScenePhotoLayout';

const HEART_LANES = [
  { id: 'h0', left: 14, dur: 5.4, delay: 0.0, size: 'h-10 w-10' },
  { id: 'h1', left: 32, dur: 6.1, delay: 1.1, size: 'h-9 w-9' },
  { id: 'h2', left: 50, dur: 5.0, delay: 0.4, size: 'h-10 w-10' },
  { id: 'h3', left: 68, dur: 6.4, delay: 1.7, size: 'h-9 w-9' },
  { id: 'h4', left: 85, dur: 5.6, delay: 0.8, size: 'h-10 w-10' },
  { id: 'h5', left: 23, dur: 5.8, delay: 2.3, size: 'h-9 w-9' },
];

/**
 * Task 1 — Catch 10 falling hearts to unlock a quiet message.
 * Hearts stay strictly inside the lower field so they NEVER fall behind the text.
 * Every heart is >= 56px, Tab-focusable, and caught with click/tap/Enter/Space.
 */
export function CatchHeartsTask({ unlockedMessage, isVisible = true, paused = false, embedded = false, onDone }) {
  const shouldReduceMotion = useReducedMotion();
  const [caught, setCaught] = useState(0);
  const [respawns, setRespawns] = useState({});
  const [showHint, setShowHint] = useState(false);
  const fieldRef = useRef(null);
  const continueBtnRef = useRef(null);

  const done = caught >= 10;

  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  // Move focus to Continue once complete so keyboard users aren't stranded
  useEffect(() => {
    if (done) {
      continueBtnRef.current?.focus();
    }
  }, [done]);

  // Auto-advance after unlocked message has been visible long enough to read
  useEffect(() => {
    if (!done || !onDone || paused || !isVisible) return undefined;
    const t = window.setTimeout(() => onDone(), 3600);
    return () => window.clearTimeout(t);
  }, [done, onDone, paused, isVisible]);

  function catchHeart(laneId) {
    if (done) return;
    setCaught((prev) => Math.min(10, prev + 1));
    setRespawns((prev) => ({ ...prev, [laneId]: (prev[laneId] || 0) + 1 }));
  }

  return (
    <section
      aria-label="Catch 10 falling hearts"
      className={`relative flex ${embedded ? 'h-full' : 'h-dvh'} w-full flex-col items-center overflow-hidden pt-14 pb-10 text-center text-[#fbf6f1]`}
    >
      {/* Text sits strictly in its own upper band — hearts never fall behind it */}
      <div className="relative z-20 flex w-full max-w-sm shrink-0 flex-col items-center px-6">
        {!done ? (
          <>
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#e9c98c]">
              A little game
            </p>
            <h2 className="mt-1.5 font-display text-3xl italic sm:text-4xl">
              Catch 10 falling hearts
            </h2>
            <p className="mt-2 text-sm font-medium text-[#e58fa8]" aria-live="polite">
              {caught} / 10 caught
            </p>
            <div className="mt-2 h-1.5 w-40 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-[#e58fa8] transition-all duration-200"
                style={{ width: `${caught * 10}%` }}
              />
            </div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: showHint ? 0.78 : 0 }}
              className="mt-2 text-xs text-[#fbf6f1]/72"
            >
              Tap the hearts below (or press Tab and Enter)
            </motion.p>
          </>
        ) : null}
      </div>

      {/* Dedicated lower falling-hearts field — mathematically isolated from the header */}
      {!done ? (
        <div
          ref={fieldRef}
          className="relative mt-2 w-full flex-1 overflow-hidden"
        >
          {HEART_LANES.map((lane, idx) => {
            const gen = respawns[lane.id] || 0;
            const staticTopPct = 14 + (idx % 3) * 28;
            return (
              <motion.button
                key={`${lane.id}-${gen}`}
                type="button"
                tabIndex={0}
                onClick={() => catchHeart(lane.id)}
                aria-label={`Catch falling heart ${idx + 1} (${caught} of 10 caught)`}
                initial={
                  shouldReduceMotion
                    ? { top: `${staticTopPct}%`, opacity: 1 }
                    : { y: -56, opacity: 0.96 }
                }
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : isVisible && !paused
                      ? { y: '68dvh', opacity: [0.95, 1, 1, 0.85] }
                      : { opacity: 0.85 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0.2 }
                    : {
                        duration: lane.dur,
                        delay: gen > 0 ? 0.15 : lane.delay,
                        repeat: Infinity,
                        ease: 'linear',
                      }
                }
                style={{ left: `${lane.left}%` }}
                className="absolute top-0 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95 focus-visible:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c]"
              >
                <Heart
                  className={`${lane.size} fill-[#e58fa8] text-[#fbf6f1]/80 drop-shadow-[0_0_14px_rgba(229,143,168,0.88)]`}
                  aria-hidden="true"
                />
              </motion.button>
            );
          })}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="relative z-20 flex max-w-sm flex-1 flex-col items-center justify-center px-6"
        >
          <Sparkles className="h-5 w-5 text-[#e9c98c]" aria-hidden="true" />
          <p className="mt-3 text-[11px] uppercase tracking-[0.24em] text-[#e9c98c]">
            Unlocked
          </p>
          <p className="mt-4 font-display text-3xl italic leading-snug text-[#fbf6f1] sm:text-4xl">
            {unlockedMessage}
          </p>
          {onDone ? (
            <button
              ref={continueBtnRef}
              type="button"
              onClick={onDone}
              className="mt-7 inline-flex min-h-[44px] items-center rounded-full border border-[#e9c98c]/65 bg-[#160a26]/65 px-7 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#e9c98c] hover:bg-[#3d1d5c]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c]"
            >
              Continue
            </button>
          ) : null}
        </motion.div>
      )}
    </section>
  );
}

/**
 * Task 2 — Scratch to reveal a secret photo (real HTML5 canvas foil overlay).
 * Preserves natural aspect ratio (never cropped). Accessible button fallback included.
 */
export function ScratchRevealTask({ photo, isVisible = true, paused = false, embedded = false, onDone }) {
  const shouldReduceMotion = useReducedMotion();
  const vp = useViewportSize();
  const canvasRef = useRef(null);
  const scratchingRef = useRef(false);
  const [revealed, setRevealed] = useState(shouldReduceMotion);
  const [showHint, setShowHint] = useState(false);
  const strokesRef = useRef(0);

  const ratio = photo?.width && photo?.height ? photo.width / photo.height : 4 / 3;
  const dims = computePolaroidDimensions({
    photo,
    vw: vp.vw,
    vh: vp.vh,
    isSideBySide: vp.isSideBySide,
    hasCaption: true,
  });

  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  // Auto-advance shortly after reveal (skipped for reduced motion so they aren't rushed)
  useEffect(() => {
    if (!revealed || shouldReduceMotion || !onDone || paused || !isVisible) return undefined;
    const t = window.setTimeout(() => onDone(), 3800);
    return () => window.clearTimeout(t);
  }, [revealed, shouldReduceMotion, onDone, paused, isVisible]);

  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 320;
    const h = Math.max(180, Math.round(w / ratio));
    canvas.width = w;
    canvas.height = h;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c8a878');
    grad.addColorStop(0.5, '#e9c98c');
    grad.addColorStop(1, '#c9889e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(22, 10, 38, 0.72)';
    ctx.font = 'italic 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Scratch to reveal', w / 2, h / 2);
  }, [ratio, revealed]);

  function scratchAt(clientX, clientY) {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();

    strokesRef.current += 1;
    if (strokesRef.current % 10 === 0) {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      const total = data.length / 4;
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] < 120) cleared += 1;
      }
      if (cleared / (total / 4) > 0.45) {
        setRevealed(true);
      }
    }
  }

  if (!photo) return null;

  return (
    <section
      aria-label="Scratch to reveal a secret photo"
      className={`relative flex ${embedded ? 'h-full' : 'h-dvh'} w-full overflow-hidden px-5 pt-14 pb-11 text-center text-[#fbf6f1] sm:px-8 ${
        vp.isSideBySide
          ? 'flex-row items-center justify-center gap-6 sm:gap-10'
          : 'flex-col items-center justify-center gap-4'
      }`}
    >
      <div className={vp.isSideBySide ? 'flex min-w-0 flex-1 flex-col items-center' : 'flex flex-col items-center'}>
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#e9c98c]">
          A secret memory
        </p>
        <h2 className="mt-1.5 font-display text-3xl italic sm:text-4xl">
          Scratch to reveal
        </h2>

        {!revealed ? (
          <div className="mt-4 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="inline-flex min-h-[40px] items-center rounded-full border border-[#e9c98c]/50 bg-[#160a26]/55 px-4 py-1.5 text-xs text-[#e9c98c] hover:bg-[#3d1d5c]/60"
            >
              Reveal photo
            </button>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: showHint ? 0.65 : 0 }}
              className="text-[11px] text-[#fbf6f1]/70"
            >
              Scratch gently over the gold shimmer
            </motion.p>
          </div>
        ) : onDone ? (
          <button
            type="button"
            onClick={onDone}
            className="mt-5 inline-flex min-h-[42px] items-center rounded-full border border-[#e9c98c]/60 bg-[#160a26]/60 px-6 py-2 text-xs font-medium text-[#e9c98c] hover:bg-[#3d1d5c]/60"
          >
            Continue
          </button>
        ) : null}
      </div>

      <div
        style={{ width: `${dims.cardW}px` }}
        className="relative max-w-full shrink-0 overflow-hidden rounded-[3px] border border-[#fbf6f1]/80 bg-[#fbf6f1] p-2 pb-2.5 shadow-[0_22px_50px_rgba(8,3,16,0.55)]"
      >
        <div
          className="relative overflow-hidden bg-[#2a173d]"
          style={{ width: `${dims.imgW}px`, height: `${dims.imgH}px` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url || photo.previewUrl}
            alt={photo.caption || 'Secret revealed photo'}
            className="block h-full w-full object-contain"
          />

          {!revealed ? (
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                scratchingRef.current = true;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (scratchingRef.current) scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                scratchingRef.current = false;
              }}
              onPointerLeave={() => {
                scratchingRef.current = false;
              }}
              className="absolute inset-0 h-full w-full touch-none cursor-crosshair"
            />
          ) : null}
        </div>

        <p className="mt-1.5 line-clamp-2 min-h-[1.4rem] break-words text-center font-script text-[16px] leading-snug text-[#3d1d5c]">
          {revealed ? photo.caption || 'Found it' : 'Drag your finger across'}
        </p>
      </div>
    </section>
  );
}

const INITIAL_SCRAMBLE = [4, 0, 7, 2, 8, 5, 1, 6, 3];

/**
 * Task 3 — Put a photo back together (3x3 puzzle, tap two pieces to swap).
 * Uses exact natural aspectRatio + backgroundSize 300% so zero cropping occurs.
 */
export function PhotoPuzzleTask({ photo, isVisible = true, paused = false, embedded = false, onDone }) {
  const vp = useViewportSize();
  const [tiles, setTiles] = useState(INITIAL_SCRAMBLE);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showHint, setShowHint] = useState(false);

  const solved = tiles.every((piece, slot) => piece === slot);
  const dims = computePolaroidDimensions({
    photo,
    vw: vp.vw,
    vh: vp.vh,
    isSideBySide: vp.isSideBySide,
    hasCaption: true,
  });

  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  // Auto-advance gently after the puzzle is completed
  useEffect(() => {
    if (!solved || !onDone || paused || !isVisible) return undefined;
    const t = window.setTimeout(() => onDone(), 3400);
    return () => window.clearTimeout(t);
  }, [solved, onDone, paused, isVisible]);

  function handleTileTap(slotIdx) {
    if (solved) return;
    if (selectedSlot === null) {
      setSelectedSlot(slotIdx);
      return;
    }
    if (selectedSlot === slotIdx) {
      setSelectedSlot(null);
      return;
    }
    setTiles((prev) => {
      const next = [...prev];
      const temp = next[selectedSlot];
      next[selectedSlot] = next[slotIdx];
      next[slotIdx] = temp;
      return next;
    });
    setSelectedSlot(null);
  }

  if (!photo) return null;
  const imgUrl = photo.url || photo.previewUrl;

  return (
    <section
      aria-label="Put the photo puzzle back together"
      className={`relative flex ${embedded ? 'h-full' : 'h-dvh'} w-full overflow-hidden px-5 pt-14 pb-11 text-center text-[#fbf6f1] sm:px-8 ${
        vp.isSideBySide
          ? 'flex-row items-center justify-center gap-6 sm:gap-10'
          : 'flex-col items-center justify-center gap-4'
      }`}
    >
      <div className={vp.isSideBySide ? 'flex min-w-0 flex-1 flex-col items-center' : 'flex flex-col items-center'}>
        <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#e9c98c]">
          One more little game
        </p>
        <h2 className="mt-1.5 font-display text-3xl italic sm:text-4xl">
          {solved ? 'Every piece fits with you.' : 'Put us back together'}
        </h2>

        {!solved ? (
          <div className="mt-4 flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setTiles([0, 1, 2, 3, 4, 5, 6, 7, 8])}
              className="inline-flex min-h-[40px] items-center rounded-full border border-[#e9c98c]/50 bg-[#160a26]/55 px-4 py-1.5 text-xs text-[#e9c98c] hover:bg-[#3d1d5c]/60"
            >
              Put together for me
            </button>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: showHint ? 0.68 : 0 }}
              className="text-[11px] text-[#fbf6f1]/70"
            >
              Tap one square, then another to trade places
            </motion.p>
          </div>
        ) : onDone ? (
          <button
            type="button"
            onClick={onDone}
            className="mt-5 inline-flex min-h-[42px] items-center rounded-full border border-[#e9c98c]/60 bg-[#160a26]/60 px-6 py-2 text-xs font-medium text-[#e9c98c] hover:bg-[#3d1d5c]/60"
          >
            Continue
          </button>
        ) : null}
      </div>

      <div
        style={{ width: `${dims.cardW}px` }}
        className="max-w-full shrink-0 rounded-[3px] border border-[#fbf6f1]/80 bg-[#fbf6f1] p-2 pb-2.5 shadow-[0_22px_50px_rgba(8,3,16,0.55)]"
      >
        <div
          className={`grid grid-cols-3 grid-rows-3 overflow-hidden bg-[#1e0f2e] ${
            solved ? 'gap-0' : 'gap-[2px]'
          }`}
          style={{ width: `${dims.imgW}px`, height: `${dims.imgH}px` }}
        >
          {tiles.map((pieceIdx, slotIdx) => {
            const col = pieceIdx % 3;
            const row = Math.floor(pieceIdx / 3);
            const selected = selectedSlot === slotIdx;

            return (
              <button
                key={slotIdx}
                type="button"
                onClick={() => handleTileTap(slotIdx)}
                disabled={solved}
                aria-label={`Puzzle piece ${slotIdx + 1}${selected ? ' (selected)' : ''}`}
                aria-pressed={selected}
                style={{
                  backgroundImage: `url("${imgUrl}")`,
                  backgroundSize: '300% 300%',
                  backgroundPosition: `${col * 50}% ${row * 50}%`,
                }}
                className={`relative h-full w-full transition-transform focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-[#e9c98c] ${
                  selected ? 'z-10 scale-95 ring-2 ring-[#e58fa8]' : ''
                }`}
              />
            );
          })}
        </div>

        <p className="mt-1.5 line-clamp-2 min-h-[1.4rem] break-words text-center font-script text-[16px] leading-snug text-[#3d1d5c]">
          {solved ? photo.caption || 'Together again' : 'Tap two pieces to swap'}
        </p>
      </div>
    </section>
  );
}