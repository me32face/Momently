'use client';

import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';
import { SmartPhoto } from '@/components/ui/SmartPhoto';
import {
  BurstConfetti,
  LightningSticker,
  PARTY_COLORS,
  StarSticker,
  STICKER_CARD_STYLE,
  WashiTapeStrip,
} from '@/components/templates/party/PartyStickers';

const BALLOON_SPECS = [
  { color: PARTY_COLORS.coral, width: 112, height: 132, rotate: -6, tape: PARTY_COLORS.marigold, offsetClass: 'mt-0' },
  { color: PARTY_COLORS.marigold, width: 102, height: 120, rotate: 5, tape: PARTY_COLORS.pink, offsetClass: 'mt-7' },
  { color: PARTY_COLORS.pink, width: 118, height: 138, rotate: 4, tape: PARTY_COLORS.coral, offsetClass: 'mt-1' },
  { color: PARTY_COLORS.cream, width: 98, height: 116, rotate: -5, tape: PARTY_COLORS.marigold, offsetClass: 'mt-8' },
  { color: PARTY_COLORS.marigold, width: 108, height: 126, rotate: -4, tape: PARTY_COLORS.pink, offsetClass: 'mt-2' },
  { color: PARTY_COLORS.coral, width: 114, height: 134, rotate: 6, tape: PARTY_COLORS.teal, offsetClass: 'mt-6' },
];

function BalloonArt({ color, width, height }) {
  return (
    <svg
      width={width}
      height={height + 46}
      viewBox="0 0 120 186"
      fill="none"
      className="block h-auto max-w-full"
      aria-hidden="true"
    >
      {/* Curly string */}
      <path
        d="M60 128 C 46 142, 74 152, 58 166 C 48 174, 62 180, 60 185"
        stroke={PARTY_COLORS.plum}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Knot */}
      <polygon
        points="54,122 66,122 62,130 58,130"
        fill={color}
        stroke={PARTY_COLORS.plum}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Balloon body */}
      <path
        d="M60 8 C 94 8, 112 34, 110 66 C 108 98, 82 119, 60 122 C 38 119, 12 98, 10 66 C 8 34, 26 8, 60 8 Z"
        fill={color}
        stroke={PARTY_COLORS.plum}
        strokeWidth="4"
      />
      {/* Crisp highlight */}
      <path
        d="M34 34 C 28 46, 26 58, 30 70"
        stroke="#FFFFFF"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.65"
      />
      <circle cx="38" cy="24" r="3.5" fill="#FFFFFF" opacity="0.7" />
    </svg>
  );
}

/**
 * Section 3: Teal background with up to 6 bobbing balloons (1 per photo if fewer than 6).
 * Tapping (or Enter/Space) squashes the balloon, bursts paper bits, and reveals a tilted
 * natural-aspect polaroid with caption. Includes a "Pop them all" button.
 */
export function PartyBalloonsSection({
  photos = [],
  poppedIds = [],
  onPop,
  onPopAll,
  onOpenPhoto,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const sectionRef = useRef(null);
  const inView = useInViewport(sectionRef);
  const runAmbient = isVisible && inView && !shouldReduceMotion;

  const [burstingIds, setBurstingIds] = useState([]);
  const [poppingIds, setPoppingIds] = useState([]);

  const poppedSet = new Set(poppedIds);
  const allPopped = photos.length > 0 && poppedIds.length >= photos.length;

  function triggerPop(photoId) {
    if (poppedSet.has(photoId) || poppingIds.includes(photoId)) return;

    if (shouldReduceMotion) {
      onPop(photoId);
      return;
    }

    setPoppingIds((prev) => [...prev, photoId]);
    setBurstingIds((prev) => [...prev, photoId]);

    window.setTimeout(() => {
      onPop(photoId);
      setPoppingIds((prev) => prev.filter((id) => id !== photoId));
    }, 180);

    window.setTimeout(() => {
      setBurstingIds((prev) => prev.filter((id) => id !== photoId));
    }, 950);
  }

  function handlePopAll() {
    if (allPopped) return;
    if (shouldReduceMotion) {
      onPopAll();
      return;
    }
    const remaining = photos.filter((p) => !poppedSet.has(p.id)).map((p) => p.id);
    setBurstingIds((prev) => Array.from(new Set([...prev, ...remaining])));
    onPopAll();
    window.setTimeout(() => {
      setBurstingIds((prev) => prev.filter((id) => !remaining.includes(id)));
    }, 950);
  }

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden px-4 py-14"
      style={{ backgroundColor: PARTY_COLORS.teal, color: PARTY_COLORS.plum }}
    >
      {/* Decorative corner stickers */}
      <StarSticker
        size={44}
        fill={PARTY_COLORS.marigold}
        className="pointer-events-none absolute left-2 top-6 -rotate-12"
      />
      <LightningSticker
        size={38}
        fill={PARTY_COLORS.pink}
        className="pointer-events-none absolute right-2 top-12 rotate-12"
      />

      <div className="relative z-10 mx-auto w-full max-w-[520px]">
        <div className="flex flex-col items-center text-center">
          <h2
            className="max-w-sm break-words font-bold leading-tight -rotate-2"
            style={{
              fontFamily: 'var(--font-fredoka), sans-serif',
              fontSize: 'clamp(1.9rem, 8.5vw, 2.75rem)',
              color: PARTY_COLORS.plum,
            }}
          >
            Pop a balloon, get a memory
          </h2>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <span
              className="inline-flex min-h-[40px] items-center rounded-full px-4 py-1.5 text-sm font-extrabold"
              style={{
                backgroundColor: PARTY_COLORS.cream,
                color: PARTY_COLORS.plum,
                border: `3px solid ${PARTY_COLORS.plum}`,
                boxShadow: `3px 3px 0 ${PARTY_COLORS.plum}`,
              }}
              aria-live="polite"
            >
              {poppedIds.length} / {photos.length} popped
            </span>

            {!allPopped && photos.length > 0 ? (
              <button
                type="button"
                onClick={handlePopAll}
                className="inline-flex min-h-[44px] items-center rounded-full px-5 py-2 text-sm font-extrabold transition-transform active:translate-x-[3px] active:translate-y-[3px]"
                style={{
                  backgroundColor: PARTY_COLORS.marigold,
                  color: PARTY_COLORS.plum,
                  ...STICKER_CARD_STYLE,
                }}
              >
                Pop them all
              </button>
            ) : null}
          </div>
        </div>

        {/* Loose two-column balloon grid */}
        {photos.length === 0 ? (
          <div
            className="mx-auto mt-10 max-w-xs rounded-2xl p-5 text-center"
            style={{ backgroundColor: PARTY_COLORS.cream, ...STICKER_CARD_STYLE }}
          >
            <p className="font-script text-2xl font-semibold">No balloons yet — add some photos!</p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 items-start gap-x-4 gap-y-6">
            {photos.map((photo, idx) => {
              const spec = BALLOON_SPECS[idx % BALLOON_SPECS.length];
              const isPopped = poppedSet.has(photo.id);
              const isPopping = poppingIds.includes(photo.id);
              const isBursting = burstingIds.includes(photo.id);
              const hasDims =
                Number.isFinite(photo.width) &&
                photo.width > 0 &&
                Number.isFinite(photo.height) &&
                photo.height > 0;

              return (
                <div
                  key={photo.id}
                  className={`relative flex min-h-[168px] flex-col items-center justify-center ${spec.offsetClass}`}
                >
                  <BurstConfetti active={isBursting} originClass="left-1/2 top-1/2" />

                  {!isPopped ? (
                    <button
                      type="button"
                      onClick={() => triggerPop(photo.id)}
                      aria-label={`Pop balloon ${idx + 1} to reveal a memory`}
                      className="group relative flex min-h-[44px] min-w-[90px] flex-col items-center rounded-2xl p-1 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#251B2E]"
                    >
                      <motion.div
                        animate={
                          isPopping
                            ? { scaleX: 1.28, scaleY: 0.7, opacity: 0.25 }
                            : runAmbient
                              ? {
                                  y: [0, -10, 0],
                                  rotate: [spec.rotate - 2, spec.rotate + 2, spec.rotate - 2],
                                }
                              : { y: 0, rotate: spec.rotate }
                        }
                        transition={
                          isPopping
                            ? { duration: 0.16, ease: 'easeOut' }
                            : {
                                duration: 2.8 + (idx % 3) * 0.45,
                                delay: idx * 0.22,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }
                        }
                        className="relative flex flex-col items-center will-change-transform"
                      >
                        <BalloonArt color={spec.color} width={spec.width} height={spec.height} />
                        <span
                          aria-hidden="true"
                          className="absolute top-[36%] rounded-full px-2 py-0.5 text-xs font-extrabold"
                          style={{
                            backgroundColor: PARTY_COLORS.cream,
                            color: PARTY_COLORS.plum,
                            border: `2.5px solid ${PARTY_COLORS.plum}`,
                          }}
                        >
                          Tap!
                        </span>
                      </motion.div>
                    </button>
                  ) : (
                    <motion.button
                      type="button"
                      onClick={() => onOpenPhoto(photo.id)}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { scale: 0.35, rotate: spec.rotate * 2.2, opacity: 0 }
                      }
                      animate={{ scale: 1, rotate: spec.rotate, opacity: 1 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0.25 }
                          : { type: 'spring', stiffness: 320, damping: 16 }
                      }
                      aria-label={photo.caption ? `View photo: ${photo.caption}` : `View photo ${idx + 1}`}
                      className="relative w-full rounded-sm p-2 pb-3 text-left transition-transform hover:scale-[1.03] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#251B2E]"
                      style={{
                        backgroundColor: PARTY_COLORS.cream,
                        ...STICKER_CARD_STYLE,
                      }}
                    >
                      <WashiTapeStrip
                        color={spec.tape}
                        className="absolute -top-2.5 left-1/2 -translate-x-1/2 -rotate-2"
                      />
                      <div
                        className="w-full overflow-hidden rounded-[2px] border-2 border-[#251B2E] bg-[#fffaf2]"
                        style={hasDims ? { aspectRatio: `${photo.width} / ${photo.height}` } : { aspectRatio: '4 / 3' }}
                      >
                        <SmartPhoto
                          src={photo.url || photo.previewUrl}
                          alt={photo.caption || `Memory ${idx + 1}`}
                          className="h-full w-full"
                          placeholderStyle={{ backgroundColor: '#f3e7d6' }}
                          eager={false}
                        />
                      </div>
                      {photo.caption ? (
                        <p className="mt-2 break-words text-center font-script text-xl font-semibold leading-tight text-[#251B2E]">
                          {photo.caption}
                        </p>
                      ) : null}
                    </motion.button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}