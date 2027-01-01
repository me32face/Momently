'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { normalizeHerNightConfig } from '@/lib/validation/page';
import { HerNightSky } from '@/components/templates/her-night/HerNightSky';
import { HerNightEmbeddedProvider } from '@/components/templates/her-night/ScenePhotoLayout';
import {
  Scene1LockedSky,
  Scene2Hello,
  Scene3Lantern,
  Scene4Note,
  splitNoteIntoParts,
} from '@/components/templates/her-night/HerNightScenesA';
import {
  MemoryMomentScene,
  Scene5FirstPhoto,
  Scene6Moments,
  Scene7FiveStars,
  Scene8Promises,
  Scene10Ending,
} from '@/components/templates/her-night/HerNightScenesB';
import {
  CatchHeartsTask,
  PhotoPuzzleTask,
  ScratchRevealTask,
} from '@/components/templates/her-night/HerNightTasks';
import { Scene9MakeAWish } from '@/components/templates/her-night/HerNightCakeScene';

const PHOTO_CYCLE_MS = 6400; // ~0.95s drift in + 4.4s opaque hold + ~0.9s drift out
const EMBEDDED_BOUNDS = { vw: 360, vh: 560, isSideBySide: false };

function normalizePhoto(photo, fallbackIdx) {
  const url = photo?.previewUrl || photo?.url || '';
  if (!url) return null;
  return {
    id: photo.id || `hn-photo-${fallbackIdx}`,
    url,
    previewUrl: url,
    width: Number(photo.width) || 4,
    height: Number(photo.height) || 3,
    caption: typeof photo.caption === 'string' ? photo.caption : '',
    photoRole: ['standard', 'first', 'secret', 'puzzle'].includes(photo.photoRole)
      ? photo.photoRole
      : 'standard',
  };
}

/**
 * Builds the live "Her Night" timeline purely from the user's saved data & uploaded photos.
 * - Never injects demo photos or demo stories.
 * - Respects photoRole tags ("first", "secret", "puzzle", "standard").
 * - Hides empty scenes and disabled tasks automatically.
 * - Distributes every uploaded photo once with zero repeats until each has appeared.
 */
function buildLiveHerNightTimeline({ data, config, rawPhotos, rawReasons }) {
  const allPhotos = (Array.isArray(rawPhotos) ? rawPhotos : [])
    .slice(0, 30)
    .map(normalizePhoto)
    .filter(Boolean);

  const noteText = typeof data.message === 'string' ? data.message.trim() : '';
  const notePartsCount = Math.max(1, splitNoteIntoParts(noteText).length);
  const reasons = (Array.isArray(rawReasons) ? rawReasons : [])
    .map((r) => String(r || '').trim())
    .filter(Boolean)
    .slice(0, 5);
  const promises = (config.promises || [])
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .slice(0, 3);

  // Pull explicitly tagged special-role photos first; never repeat them in standard pool.
  const usedIds = new Set();
  function claimTagged(role) {
    const found = allPhotos.find((p) => p.photoRole === role && !usedIds.has(p.id));
    if (found) usedIds.add(found.id);
    return found || null;
  }

  let firstPhoto = claimTagged('first');
  let scratchPhoto = config.enableScratchTask ? claimTagged('secret') : null;
  let puzzlePhoto = config.enablePuzzleTask ? claimTagged('puzzle') : null;

  // Remaining pool of unassigned uploaded photos
  const pool = allPhotos.filter((p) => !usedIds.has(p.id));
  let cursor = 0;
  function take(count) {
    if (count <= 0 || cursor >= pool.length) return [];
    const slice = pool.slice(cursor, cursor + count);
    cursor += slice.length;
    return slice;
  }

  // If user enabled scratch/puzzle without tagging a specific photo, borrow their own uploaded photo
  if (config.enableScratchTask && !scratchPhoto && pool.length - cursor > 0) {
    scratchPhoto = take(1)[0] || null;
  }
  if (config.enablePuzzleTask && !puzzlePhoto && pool.length - cursor > 0) {
    puzzlePhoto = take(1)[0] || null;
  }

  const remaining = pool.length - cursor;

  let momentsTake = 0;
  if (remaining >= 20) momentsTake = 6;
  else if (remaining >= 8) momentsTake = 4;
  else if (remaining > 0) momentsTake = Math.min(6, remaining);
  const momentsPhotos = take(momentsTake);

  const featuredSlots = {
    hello: [],
    lantern: [],
    note: [],
    stars: [],
    promises: [],
    wish: [],
    ending: [],
  };

  const featuredOrder = ['hello', 'note', 'stars', 'promises', 'ending', 'lantern', 'wish'];
  if (pool.length - cursor > 0) {
    for (const key of featuredOrder) {
      const p = take(1);
      if (p.length === 0) break;
      featuredSlots[key].push(...p);
    }
  }
  if (pool.length - cursor >= 14) {
    for (const key of ['hello', 'note', 'ending']) {
      const p = take(1);
      if (p.length === 0) break;
      featuredSlots[key].push(...p);
    }
  }

  const memoryBatches = [];
  let restCount = pool.length - cursor;
  while (restCount > 0) {
    let size = 4;
    if (restCount <= 4) size = restCount;
    else if (restCount === 5 || restCount === 6) size = 3;
    const batch = take(size);
    memoryBatches.push(batch);
    restCount -= batch.length;
  }

  const insertAfterFirst = [];
  const insertAfterStars = [];
  const insertAfterPromises = [];
  memoryBatches.forEach((batch, idx) => {
    const slot = idx % 3;
    if (slot === 0) insertAfterFirst.push(batch);
    else if (slot === 1) insertAfterStars.push(batch);
    else insertAfterPromises.push(batch);
  });

  function calcTextAutoMs(baseMs, photoList) {
    if (!photoList || photoList.length === 0) return baseMs;
    return Math.max(baseMs, photoList.length * PHOTO_CYCLE_MS + 350);
  }

  const scenes = [];

  scenes.push({
    id: 'locked',
    label: 'Locked sky',
    autoMs: null,
    interactive: true,
    featuredPhotos: [],
    preloadUrls: [],
  });

  scenes.push({
    id: 'hello',
    label: 'Hello',
    autoMs: calcTextAutoMs(4800, featuredSlots.hello),
    interactive: false,
    featuredPhotos: featuredSlots.hello,
    preloadUrls: featuredSlots.hello.map((p) => p.url),
  });

  scenes.push({
    id: 'lantern',
    label: 'Lantern',
    autoMs: calcTextAutoMs(5200, featuredSlots.lantern),
    interactive: false,
    featuredPhotos: featuredSlots.lantern,
    preloadUrls: featuredSlots.lantern.map((p) => p.url),
  });

  if (noteText) {
    scenes.push({
      id: 'note',
      label: 'A note for you',
      autoMs: calcTextAutoMs(notePartsCount * 5400, featuredSlots.note),
      interactive: false,
      featuredPhotos: featuredSlots.note,
      preloadUrls: featuredSlots.note.map((p) => p.url),
    });
  }

  if (config.enableHeartsTask) {
    scenes.push({
      id: 'hearts',
      label: 'Catch hearts',
      autoMs: null,
      interactive: true,
      featuredPhotos: [],
      preloadUrls: [],
    });
  }

  if (firstPhoto) {
    scenes.push({
      id: 'first-photo',
      label: 'The day I knew',
      autoMs: 6800,
      interactive: false,
      photo: firstPhoto,
      featuredPhotos: [],
      preloadUrls: [firstPhoto.url],
    });
  }

  insertAfterFirst.forEach((batch, idx) => {
    scenes.push({
      id: `memory-a-${idx}`,
      label: 'Memory moment',
      kind: 'memory-moment',
      autoMs: 6600,
      interactive: false,
      photos: batch,
      featuredPhotos: [],
      preloadUrls: batch.map((p) => p.url),
    });
  });

  if (scratchPhoto) {
    scenes.push({
      id: 'scratch',
      label: 'Secret photo',
      autoMs: null,
      interactive: true,
      photo: scratchPhoto,
      featuredPhotos: [],
      preloadUrls: [scratchPhoto.url],
    });
  }

  if (momentsPhotos.length > 0) {
    scenes.push({
      id: 'moments',
      label: 'Our moments',
      autoMs: null,
      interactive: true,
      photos: momentsPhotos,
      featuredPhotos: [],
      preloadUrls: momentsPhotos.map((p) => p.url),
    });
  }

  if (reasons.length > 0) {
    scenes.push({
      id: 'stars',
      label: 'Five stars',
      autoMs: null,
      interactive: true,
      reasons,
      featuredPhotos: featuredSlots.stars,
      preloadUrls: featuredSlots.stars.map((p) => p.url),
    });
  }

  insertAfterStars.forEach((batch, idx) => {
    scenes.push({
      id: `memory-b-${idx}`,
      label: 'Memory moment',
      kind: 'memory-moment',
      autoMs: 6600,
      interactive: false,
      photos: batch,
      featuredPhotos: [],
      preloadUrls: batch.map((p) => p.url),
    });
  });

  if (puzzlePhoto) {
    scenes.push({
      id: 'puzzle',
      label: 'Photo puzzle',
      autoMs: null,
      interactive: true,
      photo: puzzlePhoto,
      featuredPhotos: [],
      preloadUrls: [puzzlePhoto.url],
    });
  }

  if (promises.length > 0) {
    scenes.push({
      id: 'promises',
      label: 'Promises',
      autoMs: null,
      interactive: true,
      promises,
      featuredPhotos: featuredSlots.promises,
      preloadUrls: featuredSlots.promises.map((p) => p.url),
    });
  }

  insertAfterPromises.forEach((batch, idx) => {
    scenes.push({
      id: `memory-c-${idx}`,
      label: 'Memory moment',
      kind: 'memory-moment',
      autoMs: 6600,
      interactive: false,
      photos: batch,
      featuredPhotos: [],
      preloadUrls: batch.map((p) => p.url),
    });
  });

  scenes.push({
    id: 'wish',
    label: 'Make a wish',
    autoMs: null,
    interactive: true,
    featuredPhotos: featuredSlots.wish,
    preloadUrls: featuredSlots.wish.map((p) => p.url),
  });

  scenes.push({
    id: 'ending',
    label: 'Ending',
    autoMs: null,
    interactive: true,
    featuredPhotos: featuredSlots.ending,
    preloadUrls: featuredSlots.ending.map((p) => p.url),
  });

  return { scenes, allPhotos };
}

function HerNightLightbox({ photos, activeIndex, embedded, onClose, onSelect }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight' && activeIndex < photos.length - 1) {
        onSelect(activeIndex + 1);
      }
      if (event.key === 'ArrowLeft' && activeIndex > 0) {
        onSelect(activeIndex - 1);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, photos.length, onClose, onSelect]);

  const photo = photos[activeIndex];
  if (!photo) return null;

  const posClass = embedded ? 'absolute' : 'fixed';

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Photo gallery viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className={`${posClass} inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0514]/94 p-4 backdrop-blur-sm`}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo viewer"
        className={`${posClass} right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#fbf6f1]/25 bg-[#160a26]/80 text-[#fbf6f1] hover:text-[#e9c98c] focus-visible:outline-2 focus-visible:outline-[#e9c98c]`}
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <p className={`${posClass} left-4 top-5 text-xs tracking-[0.18em] text-[#e9c98c]`}>
        {activeIndex + 1} / {photos.length}
      </p>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[86%] w-full max-w-2xl flex-col items-center"
      >
        <div className="rounded-[3px] border border-[#fbf6f1]/75 bg-[#fbf6f1] p-2 pb-3 shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url || photo.previewUrl}
            alt={photo.caption || `Photo ${activeIndex + 1}`}
            className="block max-h-[62dvh] w-auto max-w-[calc(100vw-3.5rem)] object-contain sm:max-w-xl"
            style={embedded ? { maxHeight: '340px', maxWidth: '290px' } : undefined}
          />
          {photo.caption ? (
            <p className="mt-2 max-w-[290px] break-words text-center font-script text-lg text-[#3d1d5c] sm:max-w-xl">
              {photo.caption}
            </p>
          ) : null}
        </div>

        {photos.length > 1 ? (
          <div className="mt-4 flex items-center gap-4">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => onSelect(Math.max(0, activeIndex - 1))}
              aria-label="Previous photo"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e9c98c]/45 bg-[#160a26]/75 text-[#e9c98c] disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-[#e9c98c]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={activeIndex === photos.length - 1}
              onClick={() => onSelect(Math.min(photos.length - 1, activeIndex + 1))}
              aria-label="Next photo"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e9c98c]/45 bg-[#160a26]/75 text-[#e9c98c] disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-[#e9c98c]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}

/**
 * Live "Her Night" template shared by:
 * - Editor PhonePreview (mode="embedded")
 * - Owner preview /preview/[id] (mode="full")
 * - Public passcode-gated surprise page /s/[slug] (mode="full")
 *
 * Uses ONLY the user's saved texts & privately uploaded photos. Zero demo content.
 */
export function HerNightTemplate({
  data = {},
  photos = [],
  reasons = [],
  mode = 'full',
  hasTopBar = false,
  footerAction = null,
}) {
  const embedded = mode === 'embedded';
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();

  const config = useMemo(() => normalizeHerNightConfig(data.herNight), [data.herNight]);
  const { scenes, allPhotos } = useMemo(
    () =>
      buildLiveHerNightTimeline({
        data,
        config,
        rawPhotos: photos,
        rawReasons: reasons,
      }),
    [data, config, photos, reasons]
  );

  const [sceneIndex, setSceneIndex] = useState(0);
  const [skyLit, setSkyLit] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [heldPaused, setHeldPaused] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const downTimeRef = useRef(0);
  const safeIndex = Math.min(sceneIndex, scenes.length - 1);
  const current = scenes[safeIndex];
  const isScenePaused = heldPaused || lightboxIdx !== null;

  const nickname =
    config.nickname.trim() || data.recipientName?.trim() || 'My love';
  const lockedLine =
    config.lockedLine.trim() || 'Someone made tonight for you.';
  const lanternLine =
    config.lanternLine.trim() || 'Before you make a wish…';
  const heartsMessage =
    config.heartsMessage.trim() || 'You caught every little piece.';
  const wishPrompt = config.wishPrompt.trim() || 'Make a wish…';
  const wishDoneText =
    config.wishDoneText.trim() || 'May every quiet wish come true.';
  const endingLeadIn =
    config.endingLeadIn.trim() || 'Every star, every photo, every wish…';
  const endingBridge =
    config.endingBridge.trim() || '…they all lead back to you.';
  const finalLine =
    data.finalRevealText?.trim() ||
    (data.recipientName?.trim()
      ? `Happy Birthday, ${data.recipientName.trim()}.`
      : 'Happy Birthday.');
  const senderName = data.senderName?.trim() || '';

  const goTo = useCallback(
    (idx) => {
      const clamped = Math.max(0, Math.min(scenes.length - 1, idx));
      setBlackout(false);
      setHeldPaused(false);
      if (clamped > 0) setSkyLit(true);
      setSceneIndex(clamped);
    },
    [scenes.length]
  );

  const advance = useCallback(() => {
    setSceneIndex((prev) => {
      if (prev >= scenes.length - 1) return prev;
      setBlackout(false);
      setHeldPaused(false);
      setSkyLit(true);
      return prev + 1;
    });
  }, [scenes.length]);

  const handleReplay = useCallback(() => {
    setBlackout(false);
    setHeldPaused(false);
    setLightboxIdx(null);
    setSkyLit(false);
    setSceneIndex(0);
  }, []);

  const openPhoto = useCallback(
    (photo) => {
      if (!photo || allPhotos.length === 0) return;
      setHeldPaused(false);
      const found = allPhotos.findIndex((p) => p.id === photo.id);
      setLightboxIdx(found >= 0 ? found : 0);
    },
    [allPhotos]
  );

  useEffect(() => {
    const nextScene = scenes[safeIndex + 1];
    if (!nextScene || !nextScene.preloadUrls?.length) return;
    nextScene.preloadUrls.forEach((url) => {
      if (!url) return;
      const img = new window.Image();
      img.src = url;
    });
  }, [safeIndex, scenes]);

  useEffect(() => {
    if (!current?.autoMs || isScenePaused || !isVisible) return undefined;
    const timer = window.setTimeout(() => {
      advance();
    }, current.autoMs);
    return () => window.clearTimeout(timer);
  }, [current, isScenePaused, isVisible, advance, safeIndex]);

  function handleScenePointerDown(event) {
    if (current?.interactive || lightboxIdx !== null) return;
    if (event.target.closest('button, a')) return;
    downTimeRef.current = Date.now();
    setHeldPaused(true);
  }

  function handleScenePointerUp(event) {
    if (current?.interactive || lightboxIdx !== null) return;
    if (event.target.closest('button, a')) return;
    const elapsed = Date.now() - downTimeRef.current;
    setHeldPaused(false);
    if (elapsed > 0 && elapsed < 260) {
      advance();
    }
  }

  const posClass = embedded ? 'absolute' : 'fixed';
  const rootHeight = embedded
    ? 'h-[560px]'
    : hasTopBar
      ? 'h-[calc(100dvh-41px)]'
      : 'h-dvh';

  const content = (
    <div
      onPointerDown={handleScenePointerDown}
      onPointerUp={handleScenePointerUp}
      onPointerCancel={() => setHeldPaused(false)}
      className={`relative w-full overflow-hidden select-none bg-[#0b0514] ${rootHeight}`}
    >
      <HerNightSky lit={skyLit} blackout={blackout} animate={isVisible} embedded={embedded} />

      {safeIndex < scenes.length - 1 ? (
        <button
          type="button"
          onClick={advance}
          className={`${posClass} right-3 ${hasTopBar && !embedded ? 'top-13' : 'top-3'} z-40 rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#fbf6f1]/72 transition-colors hover:text-[#e9c98c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c]`}
        >
          Skip
        </button>
      ) : null}

      {heldPaused && !current?.interactive ? (
        <p className={`pointer-events-none ${posClass} left-1/2 ${hasTopBar && !embedded ? 'top-14' : 'top-4'} z-40 -translate-x-1/2 text-[10px] uppercase tracking-[0.22em] text-[#e9c98c]/85`}>
          Paused
        </p>
      ) : null}

      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.3 : 0.75, ease: 'easeInOut' }}
          className="relative z-10 h-full w-full"
        >
          {current.id === 'locked' ? (
            <Scene1LockedSky
              lockedLine={lockedLine}
              embedded={embedded}
              onUnlock={() => {
                setSkyLit(true);
                goTo(1);
              }}
            />
          ) : null}
          {current.id === 'hello' ? (
            <Scene2Hello
              nickname={nickname}
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
            />
          ) : null}
          {current.id === 'lantern' ? (
            <Scene3Lantern
              lanternLine={lanternLine}
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
            />
          ) : null}
          {current.id === 'note' ? (
            <Scene4Note
              note={data.message || ''}
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
            />
          ) : null}
          {current.id === 'hearts' ? (
            <CatchHeartsTask
              unlockedMessage={heartsMessage}
              isVisible={isVisible}
              paused={isScenePaused}
              embedded={embedded}
              onDone={advance}
            />
          ) : null}
          {current.id === 'first-photo' ? (
            <Scene5FirstPhoto photo={current.photo} embedded={embedded} onOpenPhoto={openPhoto} />
          ) : null}
          {current.kind === 'memory-moment' ? (
            <MemoryMomentScene photos={current.photos} embedded={embedded} onOpenPhoto={openPhoto} />
          ) : null}
          {current.id === 'scratch' ? (
            <ScratchRevealTask
              photo={current.photo}
              isVisible={isVisible}
              paused={isScenePaused}
              embedded={embedded}
              onDone={advance}
            />
          ) : null}
          {current.id === 'moments' ? (
            <Scene6Moments
              photos={current.photos}
              totalCount={allPhotos.length}
              paused={isScenePaused}
              isVisible={isVisible}
              embedded={embedded}
              onOpenPhoto={openPhoto}
              onDone={advance}
            />
          ) : null}
          {current.id === 'stars' ? (
            <Scene7FiveStars
              reasons={current.reasons}
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
              onDone={advance}
            />
          ) : null}
          {current.id === 'puzzle' ? (
            <PhotoPuzzleTask
              photo={current.photo}
              isVisible={isVisible}
              paused={isScenePaused}
              embedded={embedded}
              onDone={advance}
            />
          ) : null}
          {current.id === 'promises' ? (
            <Scene8Promises
              promises={current.promises}
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
              onDone={advance}
            />
          ) : null}
          {current.id === 'wish' ? (
            <Scene9MakeAWish
              wishPrompt={wishPrompt}
              wishDoneText={wishDoneText}
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              embedded={embedded}
              onBlackoutChange={setBlackout}
              onOpenPhoto={openPhoto}
              onDone={advance}
            />
          ) : null}
          {current.id === 'ending' ? (
            <Scene10Ending
              leadIn={endingLeadIn}
              bridge={endingBridge}
              finalLine={finalLine}
              senderName={senderName}
              photos={current.featuredPhotos}
              totalPhotosCount={allPhotos.length}
              paused={isScenePaused}
              isVisible={isVisible}
              embedded={embedded}
              footerAction={footerAction}
              onOpenPhoto={openPhoto}
              onSeeAll={() => setLightboxIdx(0)}
              onReplay={handleReplay}
            />
          ) : null}
        </motion.div>
      </AnimatePresence>

      <nav
        aria-label="Story progress"
        className={`${posClass} bottom-3.5 left-1/2 z-40 flex max-w-[calc(100%-2rem)] -translate-x-1/2 flex-nowrap items-center gap-1.5 overflow-x-auto px-2 py-1`}
      >
        {scenes.map((scene, idx) => {
          const active = idx === safeIndex;
          return (
            <button
              key={scene.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Go to scene: ${scene.label}`}
              aria-current={active ? 'step' : undefined}
              className={`h-1.5 shrink-0 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c] ${
                active
                  ? 'w-4 bg-[#e9c98c]'
                  : idx < safeIndex
                    ? 'w-1.5 bg-[#e58fa8]/75 hover:bg-[#e58fa8]'
                    : 'w-1.5 bg-[#fbf6f1]/30 hover:bg-[#fbf6f1]/55'
              }`}
            />
          );
        })}
      </nav>

      <AnimatePresence>
        {lightboxIdx !== null ? (
          <HerNightLightbox
            photos={allPhotos}
            activeIndex={lightboxIdx}
            embedded={embedded}
            onClose={() => setLightboxIdx(null)}
            onSelect={setLightboxIdx}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );

  if (embedded) {
    return (
      <HerNightEmbeddedProvider value={EMBEDDED_BOUNDS}>
        {content}
      </HerNightEmbeddedProvider>
    );
  }

  return content;
}
