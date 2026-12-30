'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MailOpen } from 'lucide-react';
import { MaskingTape, PressedFlower } from '@/components/templates/journal/JournalAssets';

/**
 * Section 3: A folded paper thank-you note held closed by a small piece of masking tape.
 * Tapping (or Enter / Space) unfolds the paper crease to reveal the full letter.
 */
export function JournalFoldedNote({ skin, title, note }) {
  const shouldReduceMotion = useReducedMotion();
  const [opened, setOpened] = useState(false);

  return (
    <section
      aria-labelledby="journal-thankyou-heading"
      className="relative px-1 py-6"
    >
      <div className="mb-4 text-center">
        <h2
          id="journal-thankyou-heading"
          className="font-display text-3xl font-semibold tracking-tight text-[#fdf5e6] drop-shadow-[0_2px_6px_rgba(20,12,6,0.5)] sm:text-4xl"
        >
          {title}
        </h2>
      </div>

      {!opened ? (
        <button
          type="button"
          onClick={() => setOpened(true)}
          aria-label={`Unfold the ${title} note`}
          className="group relative mx-auto flex min-h-[168px] w-full max-w-[380px] flex-col items-center justify-center overflow-visible rounded-[3px] px-6 py-9 text-center shadow-[0_18px_36px_rgba(24,14,8,0.34)] transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5e6c8]"
          style={{
            backgroundImage: 'url(/assets/newyear/paper.jpg)',
            backgroundSize: 'cover',
            color: skin.inkBody,
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[3px]"
            style={{ backgroundColor: skin.paperTint }}
          />
          {/* Horizontal paper fold crease */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 bg-[#8f795f]/30 shadow-[0_1px_2px_rgba(255,255,255,0.65)]"
          />
          {/* Top tape tab sealing the fold */}
          <MaskingTape
            skin={skin}
            angle={-2}
            className="absolute -top-2.5 left-1/2 z-20 -translate-x-1/2"
          />

          <div className="relative z-10 flex flex-col items-center">
            <MailOpen
              className="h-5 w-5 opacity-80"
              style={{ color: skin.inkPrimary }}
              aria-hidden="true"
            />
            <p
              className="mt-2 font-script text-3xl font-semibold"
              style={{ color: skin.inkPrimary }}
            >
              A folded note for you
            </p>
            <p className="mt-1 text-xs font-medium" style={{ color: skin.inkMuted }}>
              Tap to unfold
            </p>
          </div>
        </button>
      ) : (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, rotateX: -28, scaleY: 0.78 }}
          animate={{ opacity: 1, rotateX: 0, scaleY: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{
            transformOrigin: 'top center',
            backgroundImage: 'url(/assets/newyear/paper.jpg)',
            backgroundSize: 'cover',
            color: skin.inkBody,
          }}
          className="relative overflow-hidden rounded-[3px] px-6 py-9 shadow-[0_18px_36px_rgba(24,14,8,0.3)] sm:px-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: skin.paperTint }}
          />
          {/* Faint horizontal crease left behind after unfolding */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-[#8f795f]/20"
          />
          <MaskingTape
            skin={skin}
            angle={2}
            className="absolute -top-2 left-1/2 z-20 -translate-x-1/2"
          />
          {skin.decor === 'pressed-flowers' ? (
            <PressedFlower className="absolute -bottom-3 -left-1 -rotate-12" />
          ) : null}

          <div className="relative z-10">
            <p
              className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: skin.inkPrimary }}
            >
              {title}
            </p>
            <p className="whitespace-pre-line break-words font-script text-[1.45rem] leading-snug sm:text-2xl">
              {note}
            </p>
          </div>
        </motion.div>
      )}
    </section>
  );
}