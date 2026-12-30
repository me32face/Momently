'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { MidnightEnvelope } from '@/components/templates/MidnightEnvelope';
import { BlushLoveStory } from '@/components/templates/BlushLoveStory';
import { PartyPop } from '@/components/templates/PartyPop';
import { YearRewindDemoClient } from '@/components/demo/YearRewindDemoClient';
import { partyPopDemoData } from '@/components/demo/partyPopDemoData';
import { getThemeDemoPayload } from '@/components/themes/effects/demoData';

const DEMO_REASONS = [
  'You remember the tiny details I forget I even mentioned.',
  'Your laugh makes even the longest Mondays feel light.',
  'You always save me the last bite without making a big deal of it.',
  'You make ordinary errands feel like mini adventures.',
];

/**
 * Full-screen replayable demo modal letting creators test a theme with sample
 * birthday content before selecting it.
 */
export function ThemeDemoModal({ theme, onClose, onSelect, selectLabel = 'Use theme' }) {
  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!theme) return null;

  const sample = getThemeDemoPayload(theme);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${theme.name} interactive demo`}
      className="fixed inset-0 z-50 flex flex-col bg-black/80"
    >
      {/* Top demo bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/15 bg-[#120f0d] px-4 py-2.5 text-white">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold">{theme.name} — Sample demo</p>
          <p className="text-[10px] text-white/65">Tap through opening, photos, and finale</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {onSelect ? (
            <button
              type="button"
              onClick={() => {
                onSelect(theme.slug);
                onClose();
              }}
              className="rounded-full bg-[#e898a8] px-3.5 py-1.5 text-xs font-semibold text-[#1c0d12] hover:opacity-90"
            >
              {selectLabel}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo"
            className="rounded-full border border-white/25 p-1.5 text-white/85 hover:bg-white/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {theme.templateId === 'blush_love_story' ? (
          <BlushLoveStory
            data={sample.data}
            photos={sample.photos}
            reasons={DEMO_REASONS}
            mode="full"
          />
        ) : theme.templateId === 'party_pop' ? (
          <PartyPop {...partyPopDemoData} mode="full" />
        ) : theme.templateId === 'year_rewind' ? (
          <YearRewindDemoClient showUseLink={false} />
        ) : (
          <MidnightEnvelope
            data={sample.data}
            theme={theme}
            photos={sample.photos}
            mode="full"
            hasTopBar
          />
        )}
      </div>
    </div>
  );
}
