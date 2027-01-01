'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import {
  buildHerNightDemoPhotos,
  HER_NIGHT_DEMO_DATA,
} from '@/components/templates/her-night/herNightData';
import { HerNightSky } from '@/components/templates/her-night/HerNightSky';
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

const PHOTO_COUNT_MODES = ['0', '5', '12', '30'];
const PHOTO_CYCLE_MS = 6400; // ~0.95s drift in + 4.4s opaque hold + ~0.9s drift out

/**
 * Builds the dissolving timeline, distributing every photo once with zero repeats
 * until each photo has appeared. Each featured scene shows ONE large Polaroid at a
 * time (sequentially when assigned 2 photos).
 */
function buildHerNightTimeline(data) {
  const pool = [...(data.photos || [])];
  const allPhotos = [data.firstPhoto, ...pool].filter(Boolean);
  const notePartsCount = Math.max(1, splitNoteIntoParts(data.note).length);

  let cursor = 0;
  function take(count) {
    if (count <= 0 || cursor >= pool.length) return [];
    const slice = pool.slice(cursor, cursor + count);
    cursor += slice.length;
    return slice;
  }

  // Reserve interactive task photos first so tasks only show when a real photo exists
  const scratchPhoto = take(1)[0] || null;
  const puzzlePhoto = take(1)[0] || null;

  const remainingAfterTasks = pool.length - cursor;

  let momentsTake = 0;
  if (remainingAfterTasks >= 20) {
    momentsTake = 6;
  } else if (remainingAfterTasks >= 8) {
    momentsTake = 4;
  } else if (remainingAfterTasks > 0) {
    momentsTake = Math.min(6, remainingAfterTasks);
  }
  const momentsPhotos = take(momentsTake);

  // Distribute featured Polaroid(s) across calm/story scenes (zero repeats!)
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
  const leftoversAfterMoments = pool.length - cursor;

  if (leftoversAfterMoments > 0) {
    for (const key of featuredOrder) {
      const p = take(1);
      if (p.length === 0) break;
      featuredSlots[key].push(...p);
    }
  }
  // When plenty of photos remain (e.g. 30-photo mode), assign a 2nd sequential photo
  if (pool.length - cursor >= 14) {
    for (const key of ['hello', 'note', 'ending']) {
      const p = take(1);
      if (p.length === 0) break;
      featuredSlots[key].push(...p);
    }
  }

  // Remaining unassigned photos become calm "memory moment" scenes of 3–4 photos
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

  scenes.push({
    id: 'note',
    label: 'A note for you',
    autoMs: calcTextAutoMs(notePartsCount * 5400, featuredSlots.note),
    interactive: false,
    featuredPhotos: featuredSlots.note,
    preloadUrls: featuredSlots.note.map((p) => p.url),
  });

  scenes.push({
    id: 'hearts',
    label: 'Catch hearts',
    autoMs: null,
    interactive: true,
    featuredPhotos: [],
    preloadUrls: [],
  });

  if (data.firstPhoto) {
    scenes.push({
      id: 'first-photo',
      label: 'The day I knew',
      autoMs: 6800,
      interactive: false,
      photo: data.firstPhoto,
      featuredPhotos: [],
      preloadUrls: [data.firstPhoto.url],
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

  if ((data.reasons || []).length > 0) {
    scenes.push({
      id: 'stars',
      label: 'Five stars',
      autoMs: null,
      interactive: true,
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

  if ((data.promises || []).length > 0) {
    scenes.push({
      id: 'promises',
      label: 'Promises',
      autoMs: null,
      interactive: true,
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

/**
 * Full-screen uncropped photo viewer modal for tapping any Polaroid or "See all".
 */
function HerNightLightbox({ photos, activeIndex, onClose, onSelect }) {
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

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Photo gallery viewer"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0514]/94 p-4 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo viewer"
        className="fixed right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-[#fbf6f1]/25 bg-[#160a26]/80 text-[#fbf6f1] hover:text-[#e9c98c] focus-visible:outline-2 focus-visible:outline-[#e9c98c]"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>

      <p className="fixed left-4 top-6 text-xs tracking-[0.18em] text-[#e9c98c]">
        {activeIndex + 1} / {photos.length}
      </p>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[86dvh] w-full max-w-2xl flex-col items-center"
      >
        <div className="rounded-[3px] border border-[#fbf6f1]/75 bg-[#fbf6f1] p-2 pb-3 shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url || photo.previewUrl}
            alt={photo.caption || `Photo ${activeIndex + 1}`}
            className="block max-h-[66dvh] w-auto max-w-[calc(100vw-3.5rem)] object-contain sm:max-w-xl"
          />
          {photo.caption ? (
            <p className="mt-2 max-w-[calc(100vw-4rem)] break-words text-center font-script text-lg text-[#3d1d5c] sm:max-w-xl">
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
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e9c98c]/45 bg-[#160a26]/75 text-[#e9c98c] disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-[#e9c98c]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={activeIndex === photos.length - 1}
              onClick={() => onSelect(Math.min(photos.length - 1, activeIndex + 1))}
              aria-label="Next photo"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#e9c98c]/45 bg-[#160a26]/75 text-[#e9c98c] disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-[#e9c98c]"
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
 * Standalone full-screen dissolving demo for "Her Night" (girlfriend's birthday).
 * One large uncropped Polaroid per scene (sequential if 2), never overlapping text,
 * switching cleanly to side-by-side layout on short or landscape screens.
 */
export function HerNightDemoClient({ data = HER_NIGHT_DEMO_DATA }) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();

  const [photoMode, setPhotoMode] = useState('12');
  const [sceneIndex, setSceneIndex] = useState(0);
  const [skyLit, setSkyLit] = useState(false);
  const [blackout, setBlackout] = useState(false);
  const [heldPaused, setHeldPaused] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const downTimeRef = useRef(0);

  const activeData = useMemo(() => {
    const sample = buildHerNightDemoPhotos(photoMode);
    return {
      ...data,
      firstPhoto: sample.firstPhoto,
      photos: sample.photos,
    };
  }, [data, photoMode]);

  const { scenes, allPhotos } = useMemo(
    () => buildHerNightTimeline(activeData),
    [activeData]
  );

  const safeIndex = Math.min(sceneIndex, scenes.length - 1);
  const current = scenes[safeIndex];
  const isScenePaused = heldPaused || lightboxIdx !== null;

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

  const handleModeChange = useCallback((nextMode) => {
    setPhotoMode(nextMode);
    setSceneIndex(0);
    setSkyLit(false);
    setBlackout(false);
    setHeldPaused(false);
    setLightboxIdx(null);
  }, []);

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

  // Preload photos one scene ahead so dissolving transitions never show blank frames
  useEffect(() => {
    const nextScene = scenes[safeIndex + 1];
    if (!nextScene || !nextScene.preloadUrls?.length) return;
    nextScene.preloadUrls.forEach((url) => {
      if (!url) return;
      const img = new window.Image();
      img.src = url;
    });
  }, [safeIndex, scenes]);

  // Auto-advance calm text/memory scenes (pauses when held, tab hidden, or photo lightbox open)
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

  return (
    <div
      onPointerDown={handleScenePointerDown}
      onPointerUp={handleScenePointerUp}
      onPointerCancel={() => setHeldPaused(false)}
      className="relative h-dvh w-full overflow-hidden select-none bg-[#0b0514]"
    >
      <HerNightSky lit={skyLit} blackout={blackout} animate={isVisible} />

      {/* Subtle demo photo-count switcher (top-left) */}
      <div
        role="group"
        aria-label="Demo photo count"
        className="fixed left-3 top-3 z-40 flex items-center gap-0.5 rounded-full border border-[#fbf6f1]/18 bg-[#160a26]/55 p-0.5 backdrop-blur-xs"
      >
        {PHOTO_COUNT_MODES.map((mode) => {
          const active = photoMode === mode;
          return (
            <button
              key={mode}
              type="button"
              onClick={() => handleModeChange(mode)}
              aria-pressed={active}
              className={`min-h-[26px] min-w-[28px] rounded-full px-2 text-[10px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[#e9c98c] ${
                active
                  ? 'bg-[#e9c98c] text-[#160a26]'
                  : 'text-[#fbf6f1]/70 hover:text-[#fbf6f1]'
              }`}
            >
              {mode}
            </button>
          );
        })}
      </div>

      {/* Quiet top-right Skip link (no "Next" buttons) */}
      {safeIndex < scenes.length - 1 ? (
        <button
          type="button"
          onClick={advance}
          className="fixed right-3 top-3 z-40 rounded-full px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#fbf6f1]/72 transition-colors hover:text-[#e9c98c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e9c98c]"
        >
          Skip
        </button>
      ) : null}

      {/* Quiet paused hint while holding or viewing a photo */}
      {heldPaused && !current?.interactive ? (
        <p className="pointer-events-none fixed left-1/2 top-4 z-40 -translate-x-1/2 text-[10px] uppercase tracking-[0.22em] text-[#e9c98c]/85">
          Paused
        </p>
      ) : null}

      {/* Full-screen dissolving scenes */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${photoMode}-${current.id}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.3 : 0.75, ease: 'easeInOut' }}
          className="relative z-10 h-dvh w-full"
        >
          {current.id === 'locked' ? (
            <Scene1LockedSky
              onUnlock={() => {
                setSkyLit(true);
                goTo(1);
              }}
            />
          ) : null}
          {current.id === 'hello' ? (
            <Scene2Hello
              nickname={activeData.nickname}
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
            />
          ) : null}
          {current.id === 'lantern' ? (
            <Scene3Lantern
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
            />
          ) : null}
          {current.id === 'note' ? (
            <Scene4Note
              note={activeData.note}
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
            />
          ) : null}
          {current.id === 'hearts' ? (
            <CatchHeartsTask
              unlockedMessage={activeData.heartsMessage}
              isVisible={isVisible}
              paused={isScenePaused}
              onDone={advance}
            />
          ) : null}
          {current.id === 'first-photo' ? (
            <Scene5FirstPhoto photo={current.photo} onOpenPhoto={openPhoto} />
          ) : null}
          {current.kind === 'memory-moment' ? (
            <MemoryMomentScene photos={current.photos} onOpenPhoto={openPhoto} />
          ) : null}
          {current.id === 'scratch' ? (
            <ScratchRevealTask
              photo={current.photo}
              isVisible={isVisible}
              paused={isScenePaused}
              onDone={advance}
            />
          ) : null}
          {current.id === 'moments' ? (
            <Scene6Moments
              photos={current.photos}
              totalCount={allPhotos.length}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
              onDone={advance}
            />
          ) : null}
          {current.id === 'stars' ? (
            <Scene7FiveStars
              reasons={activeData.reasons}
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
              onDone={advance}
            />
          ) : null}
          {current.id === 'promises' ? (
            <Scene8Promises
              promises={activeData.promises}
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
              onDone={advance}
            />
          ) : null}
          {current.id === 'wish' ? (
            <Scene9MakeAWish
              photos={current.featuredPhotos}
              paused={isScenePaused}
              isVisible={isVisible}
              onBlackoutChange={setBlackout}
              onOpenPhoto={openPhoto}
              onDone={advance}
            />
          ) : null}
          {current.id === 'ending' ? (
            <Scene10Ending
              finalLine={activeData.finalLine}
              senderName={activeData.senderName}
              photos={current.featuredPhotos}
              totalPhotosCount={allPhotos.length}
              paused={isScenePaused}
              isVisible={isVisible}
              onOpenPhoto={openPhoto}
              onSeeAll={() => setLightboxIdx(0)}
              onReplay={handleReplay}
            />
          ) : null}
        </motion.div>
      </AnimatePresence>

      {/* Small progress dots along the bottom */}
      <nav
        aria-label="Story progress"
        className="fixed bottom-3.5 left-1/2 z-40 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-nowrap items-center gap-1.5 overflow-x-auto px-2 py-1"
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

      {/* Full-screen uncropped photo viewer modal */}
      <AnimatePresence>
        {lightboxIdx !== null ? (
          <HerNightLightbox
            photos={allPhotos}
            activeIndex={lightboxIdx}
            onClose={() => setLightboxIdx(null)}
            onSelect={setLightboxIdx}
          />
        ) : null}
      </AnimatePresence>
    </div>
  );
}
