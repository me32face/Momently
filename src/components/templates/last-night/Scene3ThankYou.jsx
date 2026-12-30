'use client';

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FastForward, MailOpen } from 'lucide-react';

/**
 * Scene 3 — Thank you:
 * Real paper.jpg sealed envelope resting calmly in soft evening light.
 * Break the wax seal (tap / Enter / Space) and the flap opens + letter unfolds.
 * Calm, distraction-free reading surface.
 */
export function Scene3ThankYou({
  version,
  recipientName,
  body,
  senderName,
  onSkip,
  embedded = false,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [sealed, setSealed] = useState(true);
  const letterText = body !== undefined ? body : version.thankYouBody;
  const signature = senderName !== undefined ? senderName : version.senderName;

  return (
    <section
      aria-labelledby="ln-thankyou-heading"
      className={`relative flex flex-col items-center justify-center overflow-hidden px-4 py-20 ${
        embedded ? 'min-h-[480px]' : 'min-h-dvh'
      }`}
      style={{ background: version.lookBackBg, color: version.text }}
    >
      {/* Subtle bokeh glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15 mix-blend-screen"
        style={{ backgroundImage: 'url(/assets/newyear/bokeh.jpg)' }}
      />

      {onSkip ? (
        <button
          type="button"
          onClick={onSkip}
          className="absolute right-4 top-20 z-30 inline-flex min-h-[40px] items-center gap-1 rounded-full border border-white/25 bg-black/30 px-3.5 text-xs font-medium text-white/90 hover:bg-black/45"
        >
          Skip
          <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      <div className="relative z-10 mx-auto w-full max-w-[460px]">
        <div className="mb-8 text-center">
          <p
            className="text-[11px] font-semibold uppercase tracking-[0.22em]"
            style={{ color: version.accent }}
          >
            {version.thankYouEyebrow}
          </p>
          <h2
            id="ln-thankyou-heading"
            className="mt-1 font-display text-4xl font-semibold tracking-tight sm:text-5xl"
          >
            {version.thankYouHeading}
          </h2>
        </div>

        {sealed ? (
          <button
            type="button"
            onClick={() => setSealed(false)}
            aria-label={`Break the seal to open your letter, ${recipientName}`}
            className="group relative mx-auto flex aspect-[16/11] w-full max-w-[360px] flex-col items-center justify-center overflow-hidden rounded-[4px] shadow-[0_24px_54px_rgba(0,0,0,0.45)] transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            style={{
              backgroundImage: 'url(/assets/newyear/paper.jpg)',
              backgroundSize: 'cover',
              color: '#32251c',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#f9efe0]/82"
            />
            {/* Envelope top flap diagonal fold lines */}
            <svg
              viewBox="0 0 360 248"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              <path
                d="M0 0 L180 132 L360 0"
                fill="rgba(222,204,178,0.52)"
                stroke="rgba(148,122,90,0.45)"
                strokeWidth="1.5"
              />
              <path
                d="M0 248 L145 130 M360 248 L215 130"
                stroke="rgba(148,122,90,0.3)"
                strokeWidth="1"
              />
            </svg>

            {/* Wax seal */}
            <span
              className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full shadow-[0_8px_20px_rgba(0,0,0,0.38)] transition-transform group-hover:scale-105"
              style={{
                background: `radial-gradient(circle at 35% 30%, ${version.accent}, ${version.accentStrong} 65%, #3a1a1f 100%)`,
                color: version.accentContrast,
              }}
            >
              <MailOpen className="h-5 w-5" aria-hidden="true" />
            </span>

            <p className="relative z-10 mt-10 font-script text-2xl font-semibold text-[#3b2c20]">
              For {recipientName}
            </p>
            <p className="relative z-10 mt-0.5 text-[11px] font-medium text-[#6c5744]">
              Tap to break the seal
            </p>
          </button>
        ) : (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, rotateX: -24, y: 18 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.25 : 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: 'top center',
              backgroundImage: 'url(/assets/newyear/paper.jpg)',
              backgroundSize: 'cover',
              color: '#2d2118',
            }}
            className="relative overflow-hidden rounded-[3px] px-6 py-9 shadow-[0_24px_54px_rgba(0,0,0,0.42)] sm:px-9 sm:py-11"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[#fcf5e8]/86"
            />
            {/* Faint horizontal letter fold crease */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-[1px] bg-[#a0896d]/25"
            />

            <div className="relative z-10">
              <p className="font-script text-3xl font-semibold text-[#4a3425]">
                Dear {recipientName},
              </p>
              <p className="mt-4 whitespace-pre-line break-words text-[15px] leading-[1.8] text-[#32261d]">
                {letterText}
              </p>
              {signature?.trim() ? (
                <p className="mt-7 break-words text-right font-script text-3xl text-[#5a3b26]">
                  — {signature}
                </p>
              ) : null}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}