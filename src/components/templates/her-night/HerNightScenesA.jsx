'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SceneSplitStage } from '@/components/templates/her-night/ScenePhotoLayout';

/**
 * Splits a letter cleanly into readable parts (3 lines per part, or smaller if lines
 * are very long) so long letters never crowd the featured Polaroid or clip off-screen.
 */
export function splitNoteIntoParts(note = '') {
  const rawLines = note
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (rawLines.length === 0) return [];

  const parts = [];
  let current = [];
  let charCount = 0;

  for (const line of rawLines) {
    const wouldExceedLines = current.length >= 3;
    const wouldExceedChars = current.length > 0 && charCount + line.length > 180;
    if (wouldExceedLines || wouldExceedChars) {
      parts.push(current);
      current = [line];
      charCount = line.length;
    } else {
      current.push(line);
      charCount += line.length;
    }
  }
  if (current.length > 0) parts.push(current);
  return parts;
}

/**
 * Scene 1 — Locked sky:
 * Dark quiet sky, one pulsing star in empty space.
 * "Someone made tonight for you." Soft hint appears after 4 seconds.
 */
export function Scene1LockedSky({ onUnlock, lockedLine = 'Someone made tonight for you.', embedded = false }) {
  const shouldReduceMotion = useReducedMotion();
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setShowHint(true), 4000);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <section
      aria-label="Locked night sky"
      className={`relative flex ${embedded ? 'h-full' : 'h-dvh'} flex-col items-center justify-center px-6 text-center text-[#fbf6f1]`}
    >
      <motion.button
        type="button"
        onClick={onUnlock}
        aria-label="Tap the glowing star to begin tonight"
        animate={
          shouldReduceMotion
            ? { scale: 1 }
            : { scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }
        }
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="group relative flex h-24 w-24 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#e9c98c]"
      >
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full blur-xl"
          style={{
            background: 'radial-gradient(circle, rgba(233,201,140,0.48) 0%, transparent 72%)',
          }}
        />
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="relative z-10" aria-hidden="true">
          <path
            d="M24 2 L27.8 18.8 L44 24 L27.8 29.2 L24 46 L20.2 29.2 L4 24 L20.2 18.8 Z"
            fill="#e9c98c"
            style={{ filter: 'drop-shadow(0 0 12px rgba(233,201,140,0.85))' }}
          />
          <circle cx="24" cy="24" r="4" fill="#fbf6f1" />
        </svg>
      </motion.button>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.25 }}
        className="mt-8 max-w-xs break-words font-display text-2xl italic tracking-wide text-[#fbf6f1]/92 sm:text-3xl"
      >
        {lockedLine}
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: showHint ? 0.72 : 0 }}
        transition={{ duration: 0.8 }}
        className="mt-4 text-xs uppercase tracking-[0.2em] text-[#e9c98c]"
      >
        Tap the star
      </motion.p>
    </section>
  );
}

/**
 * Scene 2 — Hello:
 * "Happy Birthday," then her nickname in large gold italic serif,
 * paired cleanly with one large Polaroid underneath (or side by side on landscape).
 */
export function Scene2Hello({
  nickname = 'My love',
  photos = [],
  paused = false,
  isVisible = true,
  onOpenPhoto,
}) {
  const shouldReduceMotion = useReducedMotion();
  const hasPhotos = photos.length > 0;

  return (
    <SceneSplitStage
      ariaLabel="Happy Birthday greeting"
      photos={photos}
      paused={paused}
      isVisible={isVisible}
      onOpenPhoto={onOpenPhoto}
    >
      <motion.p
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className={`font-display font-normal tracking-wide text-[#fbf6f1]/90 ${
          hasPhotos ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
        }`}
      >
        Happy Birthday,
      </motion.p>

      <motion.h1
        initial={
          shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }
        }
        animate={
          shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 1, clipPath: 'inset(0 0% 0 0)' }
        }
        transition={{
          delay: shouldReduceMotion ? 0 : 0.65,
          duration: shouldReduceMotion ? 0.4 : 1.5,
          ease: [0.25, 0.8, 0.25, 1],
        }}
        className={`mt-1.5 max-w-full break-words font-display font-medium italic leading-[1.06] text-[#e9c98c] ${
          hasPhotos ? 'text-5xl sm:text-6xl' : 'text-6xl sm:text-7xl'
        }`}
        style={{ textShadow: '0 0 36px rgba(233,201,140,0.32)' }}
      >
        {nickname}
      </motion.h1>

      <motion.svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 0.92, scale: 1 }}
        transition={{ delay: shouldReduceMotion ? 0.1 : 1.7, duration: 0.6 }}
        className="mt-3"
      >
        <path
          d="M12 20.5 C12 20.5 4 15.2 4 9.2 C4 6.1 6.4 4 9.2 4 C10.8 4 12 5 12 5 C12 5 13.2 4 14.8 4 C17.6 4 20 6.1 20 9.2 C20 15.2 12 20.5 12 20.5 Z"
          fill="#e58fa8"
        />
      </motion.svg>
    </SceneSplitStage>
  );
}

/**
 * Scene 3 — Lantern:
 * A single delicate glowing sky lantern floats slowly upward carrying
 * "Before you make a wish…", paired with one large Polaroid when available.
 */
export function Scene3Lantern({
  lanternLine = 'Before you make a wish…',
  photos = [],
  paused = false,
  isVisible = true,
  onOpenPhoto,
}) {
  const shouldReduceMotion = useReducedMotion();
  const hasPhotos = photos.length > 0;

  return (
    <SceneSplitStage
      ariaLabel="Sky lantern wish introduction"
      photos={photos}
      paused={paused}
      isVisible={isVisible}
      onOpenPhoto={onOpenPhoto}
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { y: 40, opacity: 0 }}
        animate={
          shouldReduceMotion
            ? { opacity: 1 }
            : isVisible
              ? { y: -6, opacity: 1 }
              : { y: 0, opacity: 1 }
        }
        transition={{ duration: shouldReduceMotion ? 0.6 : 3.2, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex flex-col items-center"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 h-36 w-36 rounded-full blur-3xl"
          style={{
            background:
              'radial-gradient(circle, rgba(233,201,140,0.42) 0%, rgba(229,143,168,0.16) 55%, transparent 78%)',
          }}
        />

        <svg
          width={hasPhotos ? '84' : '118'}
          height={hasPhotos ? '106' : '148'}
          viewBox="0 0 118 148"
          fill="none"
          className="relative z-10"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="herLanternBody" x1="59" y1="8" x2="59" y2="122" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f7e2b3" stopOpacity="0.92" />
              <stop offset="55%" stopColor="#e9c98c" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#cf7d8a" stopOpacity="0.72" />
            </linearGradient>
          </defs>
          <path
            d="M34 10 C18 32, 12 68, 30 114 H88 C106 68, 100 32, 84 10 Z"
            fill="url(#herLanternBody)"
            stroke="rgba(251,246,241,0.42)"
            strokeWidth="1.2"
          />
          <path
            d="M59 10 V114 M44 10 C34 42, 34 78, 42 114 M74 10 C84 42, 84 78, 76 114"
            stroke="rgba(122,59,94,0.22)"
            strokeWidth="1"
          />
          <ellipse cx="59" cy="114" rx="29" ry="5" fill="#7a3b5e" fillOpacity="0.65" />
          <motion.circle
            cx="59"
            cy="103"
            r="9"
            fill="#fff9eb"
            animate={
              shouldReduceMotion || !isVisible
                ? { opacity: 0.9 }
                : { opacity: [0.78, 1, 0.82] }
            }
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: shouldReduceMotion ? 0.1 : 0.65, duration: 0.9 }}
          className={`relative z-10 mt-3 max-w-xs break-words font-display italic leading-snug text-[#fbf6f1] ${
            hasPhotos ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
          }`}
        >
          {lanternLine}
        </motion.p>
      </motion.div>
    </SceneSplitStage>
  );
}

/**
 * Scene 4 — A note for you:
 * Long letters automatically split into readable parts (with subtle part selector
 * dots + scroll safety) so they never overflow or collide with the large Polaroid.
 */
export function Scene4Note({
  note = '',
  photos = [],
  paused = false,
  isVisible = true,
  onOpenPhoto,
}) {
  const shouldReduceMotion = useReducedMotion();
  const parts = useMemo(() => splitNoteIntoParts(note), [note]);
  const [partIdx, setPartIdx] = useState(0);

  const safePart = parts.length > 0 ? Math.min(partIdx, parts.length - 1) : 0;
  const activeLines = parts[safePart] || [];
  const hasPhotos = photos.length > 0;

  // Gently auto-turn multi-part letters while visible & unpaused
  useEffect(() => {
    if (parts.length <= 1 || paused || !isVisible || safePart >= parts.length - 1) {
      return undefined;
    }
    const t = window.setTimeout(() => {
      setPartIdx((prev) => Math.min(parts.length - 1, prev + 1));
    }, 5200);
    return () => window.clearTimeout(t);
  }, [parts.length, safePart, paused, isVisible]);

  return (
    <SceneSplitStage
      ariaLabel="A note for you"
      photos={photos}
      paused={paused}
      isVisible={isVisible}
      holdLast={parts.length > 1}
      onOpenPhoto={onOpenPhoto}
    >
      <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.28em] text-[#e9c98c]/85">
        A note for you
      </p>

      <div className="w-full max-w-md px-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={safePart}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: shouldReduceMotion ? 0.25 : 0.55 }}
            className={hasPhotos ? 'space-y-2.5 sm:space-y-3' : 'space-y-4 sm:space-y-5'}
          >
            {activeLines.map((line, idx) => (
              <motion.p
                key={idx}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: shouldReduceMotion ? 0 : idx * 0.45,
                  duration: shouldReduceMotion ? 0.25 : 0.75,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`break-words font-display font-normal leading-snug text-[#fbf6f1]/95 ${
                  hasPhotos ? 'text-[1.22rem] sm:text-[1.45rem]' : 'text-2xl sm:text-[1.7rem]'
                }`}
              >
                {line}
              </motion.p>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      {parts.length > 1 ? (
        <div
          className="mt-4 flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {parts.map((_, idx) => {
            const active = idx === safePart;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setPartIdx(idx)}
                aria-label={`Read letter part ${idx + 1} of ${parts.length}`}
                aria-current={active ? 'true' : undefined}
                className={`h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c] ${
                  active ? 'w-5 bg-[#e9c98c]' : 'w-2 bg-[#fbf6f1]/35 hover:bg-[#fbf6f1]/65'
                }`}
              />
            );
          })}
          <span className="ml-1 text-[10px] tracking-[0.12em] text-[#fbf6f1]/65">
            {safePart + 1}/{parts.length}
          </span>
        </div>
      ) : null}
    </SceneSplitStage>
  );
}
