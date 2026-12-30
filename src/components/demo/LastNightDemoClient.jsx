'use client';

import { useState } from 'react';
import {
  buildLastNightPhotos,
  getLastNightVersion,
  LAST_NIGHT_VERSIONS,
} from '@/components/templates/last-night/lastNightVersions';
import { Scene1Opening } from '@/components/templates/last-night/Scene1Opening';
import { Scene2LookBack } from '@/components/templates/last-night/Scene2LookBack';
import { Scene3ThankYou } from '@/components/templates/last-night/Scene3ThankYou';
import { Scene4LetGo } from '@/components/templates/last-night/Scene4LetGo';
import { Scene5Midnight } from '@/components/templates/last-night/Scene5Midnight';
import { Scene6Dawn } from '@/components/templates/last-night/Scene6Dawn';

const VERSION_LIST = Object.values(LAST_NIGHT_VERSIONS);

/**
 * Full 6-scene demo — "The Last Night of 2026":
 * 1. 11:59  -> 2. Look back -> 3. Thank you (sealed envelope)
 * -> 4. Let go (Kochi Pappanji effigy, toggleable) -> 5. Midnight -> 6. Dawn (sunrise & lanterns).
 * Existing saved pages remain untouched.
 */
export function LastNightDemoClient() {
  const [versionId, setVersionId] = useState('partner');
  const [photoMode, setPhotoMode] = useState('sample'); // 'sample' | '0' | '1' | '30'
  const [showLetGo, setShowLetGo] = useState(true);

  const version = getLastNightVersion(versionId);
  const photos = buildLastNightPhotos(photoMode);

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#0d0808]">
      {/* Sticky review switcher bar */}
      <div className="sticky top-0 z-50 border-b border-white/15 bg-[#100b0a]/95 px-3 py-2 text-white backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          {/* Version switcher */}
          <div className="flex flex-wrap items-center gap-1.5">
            {VERSION_LIST.map((v) => {
              const active = v.id === versionId;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVersionId(v.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-white text-[#140e0b]'
                      : 'border border-white/25 text-white/85 hover:bg-white/10'
                  }`}
                >
                  {v.label}
                </button>
              );
            })}
          </div>

          {/* Scene jumps + Let go toggle + photo count tester */}
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: 'ln-scene-1', label: '1' },
              { id: 'ln-scene-2', label: '2' },
              { id: 'ln-scene-3', label: '3' },
              ...(showLetGo ? [{ id: 'ln-scene-4', label: '4' }] : []),
              { id: 'ln-scene-5', label: '5' },
              { id: 'ln-scene-6', label: '6' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollToSection(s.id)}
                className="rounded-full border border-white/20 px-2.5 py-0.5 text-[10px] font-medium text-white/85 hover:bg-white/10"
                title={`Jump to scene ${s.label}`}
              >
                {s.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowLetGo((prev) => !prev)}
              aria-pressed={showLetGo}
              className={`ml-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                showLetGo
                  ? 'bg-[#e3863d] text-[#1f1006]'
                  : 'border border-white/25 text-white/65 line-through'
              }`}
            >
              Let go
            </button>

            <span className="pl-1 text-[10px] text-white/55">Photos:</span>
            {['sample', '0', '1', '30'].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPhotoMode(m)}
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  photoMode === m
                    ? 'bg-[#f0c46c] text-[#1c1208]'
                    : 'border border-white/20 text-white/75 hover:bg-white/10'
                }`}
              >
                {m === 'sample' ? '6' : m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scene 1 — 11:59 */}
      <div id="ln-scene-1" className="scroll-mt-14">
        <Scene1Opening
          key={`s1-${versionId}`}
          version={version}
          recipientName={version.sampleName}
          onComplete={() => scrollToSection('ln-scene-2')}
          onSkip={() => scrollToSection('ln-scene-2')}
        />
      </div>

      {/* Scene 2 — Look back */}
      <div id="ln-scene-2" className="scroll-mt-14">
        <Scene2LookBack
          key={`s2-${versionId}-${photoMode}`}
          version={version}
          photos={photos}
          onSkip={() => scrollToSection('ln-scene-3')}
        />
      </div>

      {/* Scene 3 — Thank you (sealed envelope) */}
      <div id="ln-scene-3" className="scroll-mt-14">
        <Scene3ThankYou
          key={`s3-${versionId}`}
          version={version}
          recipientName={version.sampleName}
          onSkip={() => scrollToSection(showLetGo ? 'ln-scene-4' : 'ln-scene-5')}
        />
      </div>

      {/* Scene 4 — Let go (Kochi Pappanji effigy; sender can toggle off) */}
      {showLetGo ? (
        <div id="ln-scene-4" className="scroll-mt-14">
          <Scene4LetGo
            key={`s4-${versionId}`}
            version={version}
            onSkip={() => scrollToSection('ln-scene-5')}
          />
        </div>
      ) : null}

      {/* Scene 5 — Midnight */}
      <div id="ln-scene-5" className="scroll-mt-14">
        <Scene5Midnight
          key={`s5-${versionId}`}
          version={version}
          recipientName={version.sampleName}
        />
      </div>

      {/* Scene 6 — Dawn (sunrise, sky lanterns, Our 2027 blank page, Replay) */}
      <div id="ln-scene-6" className="scroll-mt-14">
        <Scene6Dawn
          key={`s6-${versionId}`}
          version={version}
          recipientName={version.sampleName}
          onReplay={() => scrollToSection('ln-scene-1')}
        />
      </div>
    </div>
  );
}