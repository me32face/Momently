'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { SmartPhoto } from '@/components/ui/SmartPhoto';
import {
  MaskingTape,
  PhotoCorners,
  PressedFlower,
  RubberStamp,
  TicketStub,
} from '@/components/templates/journal/JournalAssets';

/**
 * One open journal spread representing a single 2026 memory.
 * Distinct physical treatment for each mood:
 * - happy: bright print, warm natural light, gently tilted
 * - funny: crooked print, scribbled margin note
 * - proud: clean framed print + rubber ink stamp pressing down
 * - hard: quieter, muted paper, slower settle, no decorative effects
 * - missing: single small print with generous empty breathing space
 */
export function JournalMemorySpread({ memory, index, skin, onOpenPhoto }) {
  const shouldReduceMotion = useReducedMotion();
  const mood = memory.mood || 'happy';
  const isHard = mood === 'hard';
  const isFunny = mood === 'funny';
  const isProud = mood === 'proud';
  const isMissing = mood === 'missing';
  const photo = memory.photo || null;

  const hasDims =
    photo &&
    Number.isFinite(photo.width) &&
    photo.width > 0 &&
    Number.isFinite(photo.height) &&
    photo.height > 0;

  const printRotation = isFunny
    ? index % 2 === 0
      ? 4.2
      : -4.2
    : isHard
      ? 0
      : isMissing
        ? -1.2
        : index % 2 === 0
          ? -1.6
          : 1.5;

  const settleDuration = isHard ? 0.9 : 0.55;

  return (
    <motion.article
      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: isHard ? 10 : 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: settleDuration, ease: [0.22, 1, 0.36, 1] }}
      className={`relative overflow-hidden rounded-[3px] shadow-[0_14px_32px_rgba(32,20,12,0.22)] ${
        isMissing ? 'px-6 py-14 sm:px-9 sm:py-16' : isHard ? 'px-6 py-10 sm:px-8 sm:py-12' : 'px-5 py-8 sm:px-8 sm:py-10'
      }`}
      style={{
        backgroundImage: 'url(/assets/newyear/paper.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Paper tint overlay (muted for 'hard' mood, warm natural light otherwise) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundColor: isHard ? skin.paperHardTint : skin.paperTint,
          backgroundImage:
            mood === 'happy'
              ? 'radial-gradient(circle at 82% 16%, rgba(255, 240, 200, 0.52) 0%, transparent 56%)'
              : isHard
                ? 'none'
                : undefined,
        }}
      />

      {/* Subtle ruled lines for family cloth journal (skipped on 'hard' mood for calm) */}
      {skin.id === 'family' && !isHard ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'repeating-linear-gradient(180deg, transparent 0px, transparent 31px, #9e876e 32px)',
          }}
        />
      ) : null}

      {/* Skin-specific quiet edge decoration (never on 'hard' mood) */}
      {!isHard && !isMissing && skin.decor === 'pressed-flowers' && index % 2 === 0 ? (
        <PressedFlower className="absolute -bottom-3 -right-2 rotate-12" />
      ) : null}
      {!isHard && !isMissing && skin.decor === 'tickets' && isFunny ? (
        <TicketStub
          label="GOOD TIMES · 26"
          code={`#${String(index + 1).padStart(2, '0')}`}
          className="absolute right-4 top-4 rotate-6"
        />
      ) : null}

      {/* Content */}
      <div className={`relative z-10 ${isMissing ? 'flex flex-col items-center text-center' : ''}`}>
        {/* Date & subtle mood marker */}
        <div
          className={`flex flex-wrap items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] ${
            isMissing ? 'justify-center' : 'justify-between'
          }`}
          style={{ color: skin.inkMuted }}
        >
          <span>{memory.date || '2026'}</span>
          {!isHard ? (
            <span className="opacity-70">{mood === 'missing' ? 'Missing you' : mood}</span>
          ) : (
            <span className="opacity-65">Quiet day</span>
          )}
        </div>

        {/* Optional print (never cropped; lazy loaded) */}
        {photo ? (
          <div
            className={`relative ${
              isMissing ? 'mt-8 w-[62%] max-w-[215px]' : 'mx-auto mt-6 w-full max-w-[340px]'
            }`}
          >
            {/* Masking tape mount (partner & friend) */}
            {skin.mount === 'tape' ? (
              <MaskingTape
                skin={skin}
                angle={index % 2 === 0 ? -4 : 3}
                className="absolute -top-2.5 left-1/2 z-20 -translate-x-1/2"
              />
            ) : null}

            <button
              type="button"
              onClick={() => onOpenPhoto?.(photo)}
              aria-label={photo.caption ? `Open photo: ${photo.caption}` : `Open memory photo ${index + 1}`}
              style={{
                transform: `rotate(${printRotation}deg)`,
              }}
              className="group relative block w-full rounded-[2px] bg-[#fffdf8] p-2 pb-5 shadow-[0_10px_22px_rgba(32,20,12,0.2)] transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              {/* Family archival photo corners */}
              {skin.mount === 'corners' ? <PhotoCorners color="#6d5136" /> : null}

              <div
                className={`w-full overflow-hidden bg-[#ece2d1] ${isHard ? 'grayscale-[35%] opacity-90' : ''}`}
                style={
                  hasDims
                    ? { aspectRatio: `${photo.width} / ${photo.height}` }
                    : { aspectRatio: '4 / 3' }
                }
              >
                <SmartPhoto
                  src={photo.url || photo.previewUrl}
                  alt={photo.caption || memory.date || `Memory ${index + 1}`}
                  className="h-full w-full"
                  placeholderStyle={{ backgroundColor: '#e8decb' }}
                  eager={index < 2}
                />
              </div>

              {photo.caption ? (
                <p
                  className="mt-2 truncate px-1 text-center font-script text-lg"
                  style={{ color: skin.inkMuted }}
                >
                  {photo.caption}
                </p>
              ) : null}
            </button>
          </div>
        ) : null}

        {/* Funny mood scribbled margin note */}
        {isFunny && memory.scribble ? (
          <p
            className="mt-4 -rotate-2 text-right font-script text-xl font-semibold"
            style={{ color: skin.inkPrimary }}
          >
            ↗ {memory.scribble}
          </p>
        ) : null}

        {/* Handwritten journal lines */}
        <p
          className={`whitespace-pre-line break-words font-script leading-snug ${
            isMissing
              ? 'mt-8 max-w-[260px] text-2xl'
              : photo
                ? 'mt-6 text-[1.45rem] sm:text-2xl'
                : 'mt-5 text-[1.6rem] sm:text-[1.75rem]'
          }`}
          style={{
            color: isHard ? skin.inkMuted : skin.inkBody,
          }}
        >
          {memory.text}
        </p>

        {/* Proud mood rubber stamp */}
        {isProud ? (
          <div className="mt-5 flex justify-end">
            <RubberStamp label={memory.stampLabel || 'PROUD'} color={skin.stampColor} />
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}