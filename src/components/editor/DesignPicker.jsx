'use client';

import { useState } from 'react';
import { Check, Play } from 'lucide-react';
import { DesignThumbnail } from '@/components/designs/DesignThumbnail';
import { ThemeDemoModal } from '@/components/themes/ThemeDemoModal';

/**
 * Single unified "Choose a design" picker replacing separate template + theme pickers.
 * Selecting a design sets both templateId and themeSlug in one tap.
 */
export function DesignPicker({ designs = [], selectedSlug, onSelectDesign }) {
  const [demoDesign, setDemoDesign] = useState(null);

  if (designs.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] px-4 py-6 text-center text-xs text-[var(--muted)]">
        No matching design is available yet for this choice.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-4 sm:grid-cols-2">
        {designs.map((design) => {
          const active = selectedSlug === design.slug;

          return (
            <div
              key={design.slug}
              className={`overflow-hidden rounded-2xl border transition-colors ${
                active
                  ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/25'
                  : 'border-[var(--border)] bg-[var(--bg)]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectDesign(design)}
                className="relative block w-full text-left"
              >
                <DesignThumbnail design={design} className="h-40" />

                {active ? (
                  <span
                    aria-label="Selected design"
                    className="absolute right-3 top-3 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] shadow-sm"
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                ) : null}
              </button>

              <div className="space-y-2 border-t border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div>
                  <p className="font-display text-xl font-semibold leading-tight text-[var(--text)]">
                    {design.name}
                  </p>
                  {design.description ? (
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">
                      {design.description}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onSelectDesign(design)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface-elevated)]'
                    }`}
                  >
                    {active ? 'Selected' : 'Use design'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setDemoDesign(design)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                  >
                    <Play className="h-3 w-3" aria-hidden="true" />
                    Try demo
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {demoDesign ? (
        <ThemeDemoModal
          theme={demoDesign}
          onClose={() => setDemoDesign(null)}
          onSelect={() => onSelectDesign(demoDesign)}
        />
      ) : null}
    </div>
  );
}
