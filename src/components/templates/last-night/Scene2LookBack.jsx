'use client';

import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, FastForward, X } from 'lucide-react';
import { SmartPhoto } from '@/components/ui/SmartPhoto';

function LookBackLightbox({ photos, index, version, onClose, onNavigate }) {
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

  const captionText =
    version.id === 'friend'
      ? photo.award || photo.caption
      : version.id === 'parents'
        ? photo.parentNote || photo.caption
        : photo.caption;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/90 p-4"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo"
        className="absolute right-4 top-4 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/25 bg-black/60 text-white"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[86dvh] w-full max-w-lg flex-col gap-3 rounded-sm bg-[#fcf6ea] p-3 pb-4 text-[#281f18] shadow-2xl"
      >
        <SmartPhoto
          key={photo.id || index}
          src={photo.url || photo.previewUrl}
          alt={captionText || photo.month || `Memory ${index + 1}`}
          className="h-[58dvh] w-full bg-[#e9dfce]"
          eager
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => onNavigate(-1)}
            aria-label="Previous photo"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#c8b8a0] px-3.5 text-xs font-medium"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Prev
          </button>

          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-xs font-semibold uppercase tracking-[0.14em] text-[#6d5947]">
              {photo.month || photo.milestoneDate || '2026'}
            </p>
            {captionText ? (
              <p className="truncate font-script text-xl">{captionText}</p>
            ) : null}
            <p className="text-[11px] text-[#7a6856]">
              {index + 1} / {photos.length}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate(1)}
            aria-label="Next photo"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[#c8b8a0] px-3.5 text-xs font-medium"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Scene 2 — Look back:
 * Months turn like real paper calendar pages (paper.jpg), while photographic prints
 * develop smoothly from soft faded paper into clear uncropped photos.
 */
export function Scene2LookBack({ version, photos = [], onSkip }) {
  const shouldReduceMotion = useReducedMotion();
  const [lightboxIndex, setLightboxIndex] = useState(null);

  function handleNavigate(step) {
    if (photos.length === 0) return;
    setLightboxIndex((prev) => ((prev ?? 0) + step + photos.length) % photos.length);
  }

  return (
    <section
      aria-labelledby="last-night-lookback-heading"
      className="relative overflow-hidden px-4 pb-20 pt-20"
      style={{ background: version.lookBackBg, color: version.text }}
    >
      {/* Subtle bokeh backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15 mix-blend-screen"
        style={{ backgroundImage: 'url(/assets/newyear/bokeh.jpg)' }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[500px]">
        <div className="mb-10 flex items-start justify-between gap-3">
          <div>
            <p
              className="text-[11px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: version.accent }}
            >
              {version.lookBackEyebrow}
            </p>
            <h2
              id="last-night-lookback-heading"
              className="mt-1 font-display text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
            >
              {version.lookBackTitle}
            </h2>
          </div>

          {onSkip ? (
            <button
              type="button"
              onClick={onSkip}
              className="mt-1 inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full border border-white/25 bg-black/25 px-3.5 text-xs font-medium text-white/90 hover:bg-black/40"
            >
              Skip
              <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        {photos.length === 0 ? (
          <div
            className="rounded-sm px-6 py-12 text-center text-[#36291f] shadow-xl"
            style={{ backgroundImage: 'url(/assets/newyear/paper.jpg)', backgroundSize: 'cover' }}
          >
            <p className="font-script text-2xl">
              No photos added yet — your 2026 moments will develop right here.
            </p>
          </div>
        ) : (
          <div className="space-y-9">
            {photos.map((photo, idx) => {
              const hasDims =
                Number.isFinite(photo.width) &&
                photo.width > 0 &&
                Number.isFinite(photo.height) &&
                photo.height > 0;
              const captionText =
                version.id === 'friend'
                  ? photo.award || photo.caption
                  : version.id === 'parents'
                    ? photo.parentNote || photo.caption
                    : photo.caption;

              return (
                <motion.article
                  key={photo.id || idx}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, rotateX: -22, y: 22 }
                  }
                  whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.14 }}
                  transition={{ duration: shouldReduceMotion ? 0.25 : 0.62, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    transformOrigin: 'top center',
                    perspective: 900,
                    backgroundImage: 'url(/assets/newyear/paper.jpg)',
                    backgroundSize: 'cover',
                  }}
                  className="relative overflow-hidden rounded-[3px] p-3 pb-5 text-[#2d2118] shadow-[0_20px_42px_rgba(0,0,0,0.42)] sm:p-4 sm:pb-6"
                >
                  {/* Warm paper readability veil */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#fcf5e8]/80"
                  />

                  <div className="relative z-10">
                    {/* Calendar tear-off header strip */}
                    <div className="mb-3 flex items-center justify-between border-b border-dashed border-[#a68f74]/55 pb-2">
                      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#5e4630]">
                        {photo.month || photo.milestoneDate || '2026'}
                      </span>
                      <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-[#856d54]">
                        {version.id === 'friend'
                          ? `Award ${idx + 1}`
                          : `${String(idx + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`}
                      </span>
                    </div>

                    {/* Developing print (faded -> sharp, never cropped, lazy loaded) */}
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={captionText ? `Open photo: ${captionText}` : `Open photo ${idx + 1}`}
                      className="block w-full overflow-hidden rounded-[2px] bg-[#dfd3bf] p-1.5 shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5e4630]"
                    >
                      <motion.div
                        initial={
                          shouldReduceMotion
                            ? { opacity: 1 }
                            : { opacity: 0.42, filter: 'contrast(0.75) sepia(0.35)' }
                        }
                        whileInView={{ opacity: 1, filter: 'contrast(1) sepia(0)' }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: shouldReduceMotion ? 0.01 : 0.9, ease: 'easeOut' }}
                        className="w-full overflow-hidden bg-[#efe6d6]"
                        style={
                          hasDims
                            ? { aspectRatio: `${photo.width} / ${photo.height}` }
                            : { aspectRatio: '4 / 3' }
                        }
                      >
                        <SmartPhoto
                          src={photo.url || photo.previewUrl}
                          alt={captionText || photo.month || photo.milestoneDate || `Memory ${idx + 1}`}
                          className="h-full w-full"
                          placeholderStyle={{ backgroundColor: '#e8decb' }}
                          eager={idx < 2}
                        />
                      </motion.div>
                    </button>

                    {captionText ? (
                      <p className="mt-3.5 break-words text-center font-script text-2xl leading-snug text-[#2d2118]">
                        {captionText}
                      </p>
                    ) : null}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {lightboxIndex !== null ? (
        <LookBackLightbox
          photos={photos}
          index={lightboxIndex}
          version={version}
          onClose={() => setLightboxIndex(null)}
          onNavigate={handleNavigate}
        />
      ) : null}
    </section>
  );
}