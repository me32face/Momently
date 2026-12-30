'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BookOpen } from 'lucide-react';
import { MaskingTape, PressedFlower, TicketStub } from '@/components/templates/journal/JournalAssets';

/**
 * Closed physical journal resting on the warm wood table:
 * - Partner: deep red leather cover with stitched border & embossed gold title
 * - Friend: stickered kraft cover with tape strips, ticket stub & blue marker ink
 * - Family: cloth-bound linen cover with woven texture & cream label patch
 * Tapping (or Enter / Space) opens it with a realistic page-turn swing.
 */
export function JournalCover({ skin, recipientName = 'Friend', onOpen }) {
  const shouldReduceMotion = useReducedMotion();
  const [opening, setOpening] = useState(false);

  function handleOpen() {
    if (opening) return;
    if (shouldReduceMotion) {
      onOpen?.();
      return;
    }
    setOpening(true);
    window.setTimeout(() => {
      onOpen?.();
    }, 640);
  }

  return (
    <section
      aria-label="Closed 2026 memory journal cover"
      className="flex min-h-dvh flex-col items-center justify-center px-4 py-12"
    >
      <div className="relative w-full max-w-[330px]" style={{ perspective: 1300 }}>
        {/* Underlying open paper edge peeking subtly as cover swings */}
        <div
          aria-hidden="true"
          className="absolute inset-y-1.5 right-0 left-3 rounded-r-md shadow-inner"
          style={{
            backgroundImage: 'url(/assets/newyear/paper.jpg)',
            backgroundSize: 'cover',
            borderRight: '5px solid #e7dac3',
          }}
        />

        {/* Animated cover button (turns open like a real book hinge on left spine) */}
        <motion.button
          type="button"
          onClick={handleOpen}
          disabled={opening}
          aria-label={`Open Our 2026 journal for ${recipientName}`}
          animate={
            opening
              ? shouldReduceMotion
                ? { opacity: 0 }
                : { rotateY: -108, opacity: 0.15 }
              : { rotateY: 0, opacity: 1 }
          }
          transition={{ duration: 0.65, ease: [0.32, 0.72, 0, 1] }}
          style={{
            transformOrigin: 'left center',
            background: skin.coverBg,
            border: `1px solid ${skin.coverBorder}`,
            boxShadow: '0 26px 48px rgba(24, 14, 8, 0.42), 6px 8px 0 rgba(24, 14, 8, 0.25)',
            color: skin.coverText,
          }}
          className="group relative flex min-h-[452px] w-full flex-col items-center justify-between overflow-hidden rounded-l-[4px] rounded-r-xl px-7 py-10 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5e6c8]"
        >
          {/* Spine shadow & bookmark ribbon */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-7"
            style={{
              background: `linear-gradient(90deg, ${skin.coverSpine} 0%, rgba(0,0,0,0.22) 55%, transparent 100%)`,
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 right-10 h-14 w-4 shadow-sm"
            style={{
              backgroundColor: skin.ribbonColor,
              clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)',
            }}
          />

          {/* Partner leather stitch border */}
          {skin.id === 'partner' ? (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-3.5 rounded-r-lg border border-dashed border-[#e6b89c]/45"
              />
              <PressedFlower className="absolute -right-1 top-6 rotate-12 opacity-40" />
            </>
          ) : null}

          {/* Friend stickered kraft tape + ticket stub */}
          {skin.id === 'friend' ? (
            <>
              <MaskingTape skin={skin} angle={-18} className="absolute -left-3 top-4" />
              <MaskingTape skin={skin} angle={14} className="absolute -right-3 bottom-12" />
              <TicketStub
                label="MEMORY PASS · 26"
                code="VIP"
                className="absolute right-4 top-6 rotate-6"
              />
            </>
          ) : null}

          {/* Family cloth-bound weave */}
          {skin.id === 'family' ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.12]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(0deg, rgba(255,248,232,0.5) 0px, rgba(255,248,232,0.5) 1px, transparent 1px, transparent 4px), repeating-linear-gradient(90deg, rgba(255,248,232,0.4) 0px, rgba(255,248,232,0.4) 1px, transparent 1px, transparent 4px)',
              }}
            />
          ) : null}

          {/* Top eyebrow */}
          <p
            className="relative z-10 mt-6 text-[11px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: skin.coverAccent }}
          >
            {skin.eyebrow}
          </p>

          {/* Center cover title (cloth journal uses pasted cream paper label!) */}
          <div
            className={`relative z-10 w-full max-w-[238px] ${
              skin.id === 'family'
                ? 'rounded-xs border border-[#cbb99f] bg-[#f6eedb] px-4 py-6 text-[#30241b] shadow-sm'
                : 'px-2'
            }`}
          >
            <h1
              className={`font-display text-5xl font-semibold leading-[0.98] tracking-tight ${
                skin.id === 'friend' ? '-rotate-2 font-script text-6xl font-bold' : ''
              }`}
              style={{ color: skin.id === 'family' ? '#6d4124' : skin.coverText }}
            >
              Our 2026
            </h1>
            <p
              className="mt-3 max-w-full break-words font-script text-3xl leading-snug"
              style={{ color: skin.id === 'family' ? '#30241b' : skin.coverAccent }}
            >
              for {recipientName}
            </p>
          </div>

          {/* Open cue */}
          <span
            className="relative z-10 mb-2 inline-flex min-h-[42px] items-center gap-2 rounded-full border px-5 py-2 text-xs font-semibold transition-transform group-hover:scale-[1.03]"
            style={{
              borderColor: skin.id === 'friend' ? '#1d4d8f' : `${skin.coverAccent}88`,
              backgroundColor:
                skin.id === 'friend' ? 'rgba(250,247,238,0.8)' : 'rgba(255,255,255,0.08)',
              color: skin.id === 'friend' ? '#1d4d8f' : skin.coverText,
            }}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Tap to open journal
          </span>
        </motion.button>
      </div>
    </section>
  );
}