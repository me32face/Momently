'use client';

import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SmartPhoto } from '@/components/ui/SmartPhoto';

/**
 * Semi-transparent CSS masking tape with slightly torn serrated edges.
 * No external image needed — pure CSS clip-path + natural paper sheen.
 */
export function MaskingTape({ skin, className = '', angle = -3 }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none block h-5 w-16 select-none ${className}`}
      style={{
        backgroundColor: skin.tapeBg,
        borderTop: `1px solid ${skin.tapeBorder}`,
        borderBottom: `1px solid ${skin.tapeBorder}`,
        transform: `rotate(${angle}deg)`,
        clipPath:
          'polygon(2% 0%, 98% 2%, 100% 22%, 97% 44%, 100% 66%, 98% 88%, 99% 100%, 1% 98%, 0% 76%, 3% 52%, 0% 28%)',
        backgroundImage:
          'repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 2px, transparent 2px, transparent 7px)',
        boxShadow: '0 2px 5px rgba(32, 20, 12, 0.14)',
        backdropFilter: 'blur(0.5px)',
      }}
    />
  );
}

/**
 * Classic archival photo corner mounts for the Family cloth-bound journal.
 */
export function PhotoCorners({ color = '#5e4934' }) {
  const base = 'pointer-events-none absolute z-10 h-5 w-5 shadow-xs';
  return (
    <>
      <span
        aria-hidden="true"
        className={`${base} -left-1 -top-1`}
        style={{ backgroundColor: color, clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
      />
      <span
        aria-hidden="true"
        className={`${base} -right-1 -top-1`}
        style={{ backgroundColor: color, clipPath: 'polygon(0 0, 100% 0, 100% 100%)' }}
      />
      <span
        aria-hidden="true"
        className={`${base} -bottom-1 -left-1`}
        style={{ backgroundColor: color, clipPath: 'polygon(0 0, 0 100%, 100% 100%)' }}
      />
      <span
        aria-hidden="true"
        className={`${base} -bottom-1 -right-1`}
        style={{ backgroundColor: color, clipPath: 'polygon(100% 0, 0 100%, 100% 100%)' }}
      />
    </>
  );
}

/**
 * Subtle pressed botanical sprig for the Partner leather journal margins.
 */
export function PressedFlower({ className = '' }) {
  return (
    <svg
      width="56"
      height="78"
      viewBox="0 0 56 78"
      fill="none"
      className={`pointer-events-none select-none opacity-45 ${className}`}
      aria-hidden="true"
    >
      <path d="M28 74 C28 52, 25 34, 30 14" stroke="#6c5a4b" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M27 52 C17 48, 12 40, 14 34 C20 35, 25 42, 27 52 Z" fill="#a88b7d" fillOpacity="0.45" />
      <path d="M28 42 C38 38, 43 31, 41 25 C35 26, 30 33, 28 42 Z" fill="#a88b7d" fillOpacity="0.4" />
      <ellipse cx="30" cy="14" rx="6" ry="8" fill="#c98594" fillOpacity="0.6" />
      <ellipse cx="23" cy="16" rx="5.5" ry="7" fill="#d9a1ad" fillOpacity="0.55" transform="rotate(-24 23 16)" />
      <ellipse cx="36" cy="17" rx="5.5" ry="7" fill="#b86d7d" fillOpacity="0.55" transform="rotate(24 36 17)" />
      <circle cx="30" cy="17" r="2.2" fill="#8b4f5a" fillOpacity="0.65" />
    </svg>
  );
}

/**
 * Tiny perforated ticket stub for the Friend kraft journal.
 */
export function TicketStub({ label = 'ADMIT ONE · 2026', code = 'NO. 042', className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inline-flex select-none items-center gap-2 rounded-[3px] border border-dashed border-[#4e5d75]/60 bg-[#f6ebd3]/85 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#1d4d8f] shadow-xs ${className}`}
    >
      <span>{label}</span>
      <span className="border-l border-dashed border-[#4e5d75]/50 pl-2 opacity-75">{code}</span>
    </div>
  );
}

/**
 * Tactile rubber ink stamp that presses down firmly into the paper on reveal.
 */
export function RubberStamp({ label = 'PROUD', color = '#8a2942' }) {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.55, rotate: -14 }}
      whileInView={{ opacity: 0.88, scale: 1, rotate: -8 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={
        shouldReduceMotion
          ? { duration: 0.01 }
          : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }
      }
      style={{ borderColor: color, color }}
      className="inline-block select-none rounded-[4px] border-[2.5px] px-3 py-1 text-xs font-extrabold uppercase tracking-[0.22em]"
    >
      {label}
    </motion.div>
  );
}

/**
 * Clean uncropped full-screen photo viewer for journal film prints.
 */
export function JournalLightbox({ photos, index, skin, onClose, onNavigate }) {
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') onNavigate(1);
      if (event.key === 'ArrowLeft') onNavigate(-1);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, onNavigate]);

  const photo = photos[index];
  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1c140e]/88 p-4"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo"
        className="absolute right-4 top-4 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/30 bg-[#2a1f16]/90 text-[#fdf7ee]"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[86dvh] w-full max-w-lg flex-col gap-3 rounded-sm bg-[#fcf6ea] p-3 pb-4 shadow-2xl"
        style={{ color: skin.inkBody }}
      >
        <SmartPhoto
          key={photo.id || index}
          src={photo.url || photo.previewUrl}
          alt={photo.caption || `Journal memory ${index + 1}`}
          className="h-[58dvh] w-full bg-[#efe5d2]"
          eager
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous photo"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#cbb99f] px-3.5 text-xs font-medium"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Prev
          </button>

          <div className="min-w-0 flex-1 text-center">
            {photo.caption ? (
              <p className="truncate font-script text-2xl" style={{ color: skin.inkPrimary }}>
                {photo.caption}
              </p>
            ) : null}
            <p className="text-[11px]" style={{ color: skin.inkMuted }}>
              {index + 1} / {photos.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next photo"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#cbb99f] px-3.5 text-xs font-medium"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}