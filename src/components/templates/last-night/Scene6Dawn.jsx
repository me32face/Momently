'use client';

import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';

/**
 * Scene 6 — Dawn:
 * Warm photographic sunrise (sunrise.jpg), rising sky lanterns carrying the sender's wishes,
 * a blank first page "Our 2027" (paper.jpg), the final message, and Replay.
 */
export function Scene6Dawn({
  version,
  recipientName,
  wishes: wishesProp,
  finalMessage: finalMessageProp,
  senderName: senderNameProp,
  footerAction = null,
  onReplay,
  embedded = false,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const sectionRef = useRef(null);
  const inView = useInViewport(sectionRef);
  const runAmbient = isVisible && inView && !shouldReduceMotion;

  const wishes = wishesProp !== undefined ? wishesProp : version.wishes || [];
  const finalMessage = finalMessageProp !== undefined ? finalMessageProp : version.finalMessage;
  const senderName = senderNameProp !== undefined ? senderNameProp : version.senderName;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="ln-dawn-heading"
      className={`relative flex flex-col items-center justify-center overflow-hidden px-4 pb-24 pt-20 ${
        embedded ? 'min-h-[520px]' : 'min-h-dvh'
      }`}
      style={{ color: '#2b1e15' }}
    >
      {/* Real photographic golden sunrise */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: 'url(/assets/newyear/sunrise.jpg)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2b1f2e]/35 via-[#f5d8b2]/25 to-[#f6e3c8]/75"
      />

      <div className="relative z-10 mx-auto w-full max-w-[480px]">
        <div className="text-center text-[#fff9ef] drop-shadow-[0_2px_10px_rgba(32,18,12,0.5)]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em]">
            First morning of 2027
          </p>
          <h2
            id="ln-dawn-heading"
            className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl"
          >
            Dawn
          </h2>
        </div>

        {/* Sky lanterns carrying wishes (hidden when empty) */}
        {wishes.length > 0 ? (
          <div className="relative mt-7 flex flex-wrap items-end justify-center gap-3 sm:gap-4">
            {wishes.map((wish, idx) => (
              <motion.div
                key={`${wish}-${idx}`}
                animate={
                  runAmbient
                    ? {
                        y: [0, -10 - (idx % 2) * 5, 0],
                        rotate: [idx % 2 === 0 ? -1.5 : 1.5, idx % 2 === 0 ? 1.5 : -1.5, idx % 2 === 0 ? -1.5 : 1.5],
                      }
                    : { y: 0, rotate: 0 }
                }
                transition={{
                  duration: 4 + idx * 0.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="flex w-[132px] flex-col items-center rounded-t-3xl rounded-b-xl border border-[#f5c87e]/75 px-3 py-4 text-center shadow-[0_14px_30px_rgba(140,72,22,0.28)]"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,232,174,0.92) 0%, rgba(248,184,104,0.88) 72%, rgba(226,132,56,0.9) 100%)',
                  color: '#3c210e',
                }}
              >
                <span
                  aria-hidden="true"
                  className="mb-2 h-2 w-2 rounded-full bg-[#fffaf0] shadow-[0_0_12px_4px_#fff2bd]"
                />
                <p className="break-words font-script text-lg font-semibold leading-tight">{wish}</p>
              </motion.div>
            ))}
          </div>
        ) : null}

        {/* Blank first page "Our 2027" + final message */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          style={{ backgroundImage: 'url(/assets/newyear/paper.jpg)', backgroundSize: 'cover' }}
          className="relative mt-10 overflow-hidden rounded-[3px] px-6 py-10 text-center shadow-[0_22px_48px_rgba(40,22,12,0.3)] sm:px-9"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#fffaf2]/88"
          />
          <div className="relative z-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7c6146]">
              Page one · Blank &amp; waiting
            </p>
            <h3 className="mt-2 font-display text-4xl font-semibold tracking-tight text-[#2c1f16]">
              Our 2027
            </h3>
            <div className="mx-auto my-5 h-[1px] w-16 bg-[#c6af91]" />
            {finalMessage?.trim() ? (
              <p className="mx-auto max-w-sm whitespace-pre-line break-words text-sm leading-relaxed text-[#3a2b20] sm:text-base">
                {finalMessage}
              </p>
            ) : null}
            {senderName?.trim() ? (
              <p className="mt-5 break-words font-script text-3xl text-[#5f3d26]">
                — {senderName}
              </p>
            ) : null}
            <p className="mt-1 text-xs text-[#7c6550]">for {recipientName}</p>

            <button
              type="button"
              onClick={onReplay}
              className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#5f3d26]/40 bg-[#f6ebd8] px-6 py-2.5 text-xs font-semibold text-[#362417] hover:bg-[#efe0c5] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5f3d26]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Replay from 11:59
            </button>
          </div>
        </motion.div>

        {footerAction ? (
          <div className="mt-8 flex justify-center">{footerAction}</div>
        ) : null}
      </div>
    </section>
  );
}