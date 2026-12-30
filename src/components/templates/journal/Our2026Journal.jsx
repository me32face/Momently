'use client';

import { useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { useInViewport } from '@/components/templates/blush/BlushArt';
import { getCinemaLook } from '@/components/templates/year-rewind-cinema/cinemaLooks';
import { MidnightFireworksCanvas } from '@/components/templates/year-rewind-cinema/MidnightFireworksCanvas';
import { getJournalSkin } from '@/components/templates/journal/journalThemes';
import {
  JournalLightbox,
  MaskingTape,
  PressedFlower,
  TicketStub,
} from '@/components/templates/journal/JournalAssets';
import { JournalCover } from '@/components/templates/journal/JournalCover';
import { JournalMemorySpread } from '@/components/templates/journal/JournalMemorySpread';
import { JournalFoldedNote } from '@/components/templates/journal/JournalFoldedNote';

/**
 * "Our 2026": a tactile handmade New Year memory journal resting on a real lightened wood table.
 * Uses real assets from public/assets/newyear/: wood.jpg, paper.jpg, fireworks-poster.jpg.
 * Masking tape is pure semi-transparent torn-edge CSS; fireworks reuse MidnightFireworksCanvas over the poster.
 */
export function Our2026Journal({
  recipientType = 'partner',
  recipientRelation = '',
  recipientName,
  senderName,
  memories = [],
  thankYouNote,
  futureItems = [],
  finalWish,
  footerAction = null,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isPageVisible = usePageVisible();
  const midnightRef = useRef(null);
  const midnightInView = useInViewport(midnightRef);
  const fireworksRef = useRef(null);

  const skin = getJournalSkin(recipientType, recipientRelation);
  const fireworkLook = getCinemaLook(skin.fireworkLookId);

  const displayName = recipientName?.trim() || skin.defaultName;
  const displaySender = senderName?.trim() || skin.defaultSender;
  const displayThankYou = thankYouNote?.trim() || skin.thankYouNote;
  const displayFuture = futureItems.length > 0 ? futureItems : skin.futureItems;
  const displayWish = finalWish?.trim() || skin.finalWish;

  const [isOpened, setIsOpened] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [midnightLaunched, setMidnightLaunched] = useState(false);

  const allPhotos = useMemo(
    () => memories.map((m) => m.photo).filter(Boolean),
    [memories]
  );

  function handleOpenPhoto(photo) {
    const idx = allPhotos.findIndex((p) => p.id === photo.id);
    if (idx !== -1) setLightboxIndex(idx);
  }

  function handleNavigate(step) {
    if (allPhotos.length === 0) return;
    setLightboxIndex((prev) => ((prev ?? 0) + step + allPhotos.length) % allPhotos.length);
  }

  function handleLaunchBurst(event) {
    if (shouldReduceMotion) return;
    setMidnightLaunched(true);
    if (event?.clientX) {
      fireworksRef.current?.launchAt(event.clientX, event.clientY);
    } else {
      fireworksRef.current?.launchBurst(0.28 + Math.random() * 0.44, 0.22 + Math.random() * 0.26);
    }
  }

  function handleReplay() {
    setIsOpened(false);
    setLightboxIndex(null);
    setMidnightLaunched(false);
    fireworksRef.current?.clear();
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? 'auto' : 'smooth' });
  }

  return (
    <div
      className="relative min-h-dvh overflow-x-clip"
      style={{
        backgroundImage: 'url(/assets/newyear/wood.jpg)',
        backgroundSize: '540px auto',
        backgroundRepeat: 'repeat',
      }}
    >
      {/* Warm soft daylight overlay so wood feels airy, warm, and never heavy */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(238, 214, 186, 0.42) 0%, rgba(196, 158, 122, 0.34) 55%, rgba(92, 62, 38, 0.45) 100%)',
        }}
      />

      {!isOpened ? (
        <div className="relative z-10">
          <JournalCover
            skin={skin}
            recipientName={displayName}
            onOpen={() => {
              setIsOpened(true);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          />
        </div>
      ) : (
        <main className="relative z-10">
          {/* Open Journal Header & Memory Spreads */}
          <div className="mx-auto w-full max-w-[520px] space-y-10 px-4 pb-16 pt-12">
            {/* Journal opening title page */}
            <header className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#fdf3e1] drop-shadow-[0_1px_4px_rgba(24,14,8,0.6)]">
                {skin.eyebrow}
              </p>
              <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-[#fffaf0] drop-shadow-[0_2px_8px_rgba(24,14,8,0.55)] sm:text-5xl">
                {skin.memoriesTitle}
              </h1>
              <p className="mt-1 break-words font-script text-3xl text-[#faebd2] drop-shadow-[0_1px_5px_rgba(24,14,8,0.55)]">
                Our 2026, for {displayName}
              </p>
            </header>

            {/* 2. Memories (every mood represented) */}
            {memories.length === 0 ? (
              <div
                className="rounded-[3px] px-6 py-12 text-center shadow-[0_12px_28px_rgba(24,14,8,0.22)]"
                style={{
                  backgroundImage: 'url(/assets/newyear/paper.jpg)',
                  backgroundSize: 'cover',
                  color: skin.inkBody,
                }}
              >
                <p className="font-script text-2xl">
                  Add your first memory to begin filling these pages.
                </p>
              </div>
            ) : (
              <div className="space-y-9">
                {memories.map((memory, idx) => (
                  <JournalMemorySpread
                    key={memory.id || idx}
                    memory={memory}
                    index={idx}
                    skin={skin}
                    onOpenPhoto={handleOpenPhoto}
                  />
                ))}
              </div>
            )}

            {/* 3. Folded Thank-you Note */}
            <div className="pt-4">
              <JournalFoldedNote
                skin={skin}
                title={skin.thankYouTitle}
                note={displayThankYou}
              />
            </div>
          </div>

          {/* 4. Midnight — table dims, real fireworks-poster.jpg + canvas fireworks (NO video) */}
          <section
            ref={midnightRef}
            onClick={(event) => {
              if (event.target.closest('button')) return;
              handleLaunchBurst(event);
            }}
            aria-label="Midnight New Year celebration"
            className={`relative flex min-h-[78dvh] flex-col items-center justify-center overflow-hidden px-5 py-20 text-center ${
              !shouldReduceMotion ? 'cursor-crosshair' : ''
            }`}
          >
            {/* Real photo poster background (dims wood table seamlessly) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: 'url(/assets/newyear/fireworks-poster.jpg)' }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#170f0a]/80 via-[#0d1424]/45 to-[#1c130d]/85"
            />

            {/* Reused single HTML5 canvas fireworks engine layered over the poster */}
            <MidnightFireworksCanvas
              ref={fireworksRef}
              look={fireworkLook}
              recipientName={displayName}
              active={midnightInView && isPageVisible && !shouldReduceMotion}
              isVisible={isPageVisible}
              inView={midnightInView}
            />

            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              onViewportEnter={() => {
                if (!shouldReduceMotion && !midnightLaunched) {
                  setMidnightLaunched(true);
                  window.setTimeout(() => {
                    fireworksRef.current?.launchBurst(0.28, 0.28);
                    fireworksRef.current?.launchBurst(0.72, 0.26);
                    fireworksRef.current?.launchName();
                  }, 180);
                }
              }}
              transition={{ duration: 0.6 }}
              className="relative z-30 mx-auto max-w-md"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#f5d59c]">
                Midnight · 2027
              </p>
              <h2 className="mt-3 max-w-full break-words font-display text-4xl font-semibold leading-tight text-[#fffaf2] drop-shadow-[0_4px_18px_rgba(0,0,0,0.65)] sm:text-5xl">
                Happy New Year,
                <br />
                <span className="font-script text-5xl font-normal text-[#f7dca8] sm:text-6xl">
                  {displayName}
                </span>
              </h2>

              {!shouldReduceMotion ? (
                <div className="mt-7 flex flex-col items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleLaunchBurst(null)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#f5d59c]/70 bg-[#1a1310]/65 px-5 py-2 text-xs font-semibold text-[#fff5e2] backdrop-blur-xs hover:bg-[#1a1310]/85"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#f5d59c]" aria-hidden="true" />
                    Launch firework
                  </button>
                  <p className="text-[11px] text-[#e7dccb]/85">
                    Tap anywhere in the sky for more
                  </p>
                </div>
              ) : null}
            </motion.div>
          </section>

          {/* 5. 2027 — Fresh journal page */}
          <div className="mx-auto w-full max-w-[520px] px-4 pb-20 pt-14">
            <motion.section
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55 }}
              className="relative overflow-hidden rounded-[3px] px-6 py-10 shadow-[0_18px_40px_rgba(24,14,8,0.28)] sm:px-8"
              style={{
                backgroundImage: 'url(/assets/newyear/paper.jpg)',
                backgroundSize: 'cover',
                color: skin.inkBody,
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ backgroundColor: 'rgba(253, 249, 240, 0.88)' }}
              />
              <MaskingTape
                skin={skin}
                angle={-2}
                className="absolute -top-2 left-1/2 z-20 -translate-x-1/2"
              />
              {skin.decor === 'pressed-flowers' ? (
                <PressedFlower className="absolute -bottom-3 -right-2 rotate-12" />
              ) : null}
              {skin.decor === 'tickets' ? (
                <TicketStub label="HELLO 2027" code="NEW" className="absolute right-4 top-5 rotate-6" />
              ) : null}

              <div className="relative z-10">
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.22em]"
                  style={{ color: skin.inkPrimary }}
                >
                  Fresh page
                </p>
                <h2
                  className="mt-1 font-display text-4xl font-semibold tracking-tight"
                  style={{ color: skin.inkPrimary }}
                >
                  {skin.futureTitle}
                </h2>

                <p className="mt-5 font-script text-2xl font-semibold" style={{ color: skin.inkMuted }}>
                  {skin.futureSub}
                </p>
                <ul className="mt-3 space-y-2.5">
                  {displayFuture.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm leading-relaxed sm:text-base">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 inline-block h-3.5 w-3.5 shrink-0 rounded-[2px] border"
                        style={{ borderColor: skin.inkPrimary }}
                      />
                      <span className="break-words">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 border-t border-dashed border-[#bfa88b]/60 pt-6">
                  <p className="whitespace-pre-line break-words font-script text-2xl leading-snug">
                    {displayWish}
                  </p>
                  {displaySender ? (
                    <p
                      className="mt-4 break-words text-right font-script text-3xl font-semibold"
                      style={{ color: skin.inkPrimary }}
                    >
                      — {displaySender}
                    </p>
                  ) : null}
                </div>

                <div className="mt-8 flex justify-center">
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2 text-xs font-semibold transition-colors hover:bg-black/5"
                    style={{ borderColor: skin.inkPrimary, color: skin.inkPrimary }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Replay journal
                  </button>
                </div>
              </div>
            </motion.section>

            {footerAction ? (
              <div className="mt-8 flex justify-center">{footerAction}</div>
            ) : null}
          </div>
        </main>
      )}

      {/* Full-screen photo lightbox */}
      {lightboxIndex !== null ? (
        <JournalLightbox
          photos={allPhotos}
          index={lightboxIndex}
          skin={skin}
          onClose={() => setLightboxIndex(null)}
          onNavigate={handleNavigate}
        />
      ) : null}
    </div>
  );
}