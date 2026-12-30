'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { OCCASIONS, RECIPIENT_TYPES } from '@/lib/constants';
import { DesignThumbnail } from '@/components/designs/DesignThumbnail';
import { ThemeDemoModal } from '@/components/themes/ThemeDemoModal';

/**
 * Public filterable gallery of finished, live Momently designs.
 * Filter by occasion and recipient, optionally preview with sample data,
 * or jump straight to /create with that design pre-selected.
 */
export function DesignsGallery({ designs = [] }) {
  const router = useRouter();
  const [selectedOccasion, setSelectedOccasion] = useState('all');
  const [selectedRecipient, setSelectedRecipient] = useState('all');
  const [previewDesign, setPreviewDesign] = useState(null);

  const occasionOptions = useMemo(
    () =>
      OCCASIONS.filter((occasion) =>
        designs.some((design) => (design.occasions || []).includes(occasion.id))
      ),
    [designs]
  );

  const recipientOptions = useMemo(
    () =>
      RECIPIENT_TYPES.filter((person) =>
        designs.some((design) => (design.recipientTypes || ['partner']).includes(person.id))
      ),
    [designs]
  );

  const filteredDesigns = useMemo(
    () =>
      designs.filter((design) => {
        const matchesOccasion =
          selectedOccasion === 'all' || (design.occasions || []).includes(selectedOccasion);
        const matchesRecipient =
          selectedRecipient === 'all' ||
          (design.recipientTypes || ['partner']).includes(selectedRecipient);
        return matchesOccasion && matchesRecipient;
      }),
    [designs, selectedOccasion, selectedRecipient]
  );

  const hasActiveFilters = selectedOccasion !== 'all' || selectedRecipient !== 'all';

  function resetFilters() {
    setSelectedOccasion('all');
    setSelectedRecipient('all');
  }

  function handleUseDesign(design) {
    router.push(`/create?design=${encodeURIComponent(design.slug)}`);
  }

  return (
    <div className="space-y-8">
      {/* Filters */}
      <section
        aria-label="Filter designs"
        className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
            Filter designs
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Occasion filter */}
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--muted)]">Occasion</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedOccasion('all')}
                aria-pressed={selectedOccasion === 'all'}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedOccasion === 'all'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface-elevated)]'
                }`}
              >
                All occasions
              </button>
              {occasionOptions.map((occasion) => {
                const active = selectedOccasion === occasion.id;
                return (
                  <button
                    key={occasion.id}
                    type="button"
                    onClick={() => setSelectedOccasion(occasion.id)}
                    aria-pressed={active}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface-elevated)]'
                    }`}
                  >
                    {occasion.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recipient filter */}
          <div>
            <p className="mb-2 text-xs font-medium text-[var(--muted)]">Who it&apos;s for</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedRecipient('all')}
                aria-pressed={selectedRecipient === 'all'}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  selectedRecipient === 'all'
                    ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface-elevated)]'
                }`}
              >
                Anyone
              </button>
              {recipientOptions.map((person) => {
                const active = selectedRecipient === person.id;
                return (
                  <button
                    key={person.id}
                    type="button"
                    onClick={() => setSelectedRecipient(person.id)}
                    aria-pressed={active}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                        : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface-elevated)]'
                    }`}
                  >
                    {person.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Cards grid */}
      {filteredDesigns.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
          <p className="font-display text-2xl font-semibold text-[var(--text)]">
            No designs match those filters yet
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--muted)]">
            Try clearing a filter to see every finished design currently ready to use.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] hover:opacity-90"
          >
            Show all designs
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDesigns.map((design) => (
            <article
              key={design.slug}
              className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition-shadow hover:shadow-md"
            >
              <DesignThumbnail design={design} className="h-48" />

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-2.5">
                  <div>
                    <h2 className="font-display text-2xl font-semibold leading-tight text-[var(--text)]">
                      {design.name}
                    </h2>
                    <p className="mt-1 text-xs font-medium text-[var(--accent)]">
                      Suits: {design.suitsLabel}
                    </p>
                  </div>

                  {design.description ? (
                    <p className="text-sm leading-relaxed text-[var(--muted)]">
                      {design.description}
                    </p>
                  ) : null}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-2">
                  <Link
                    href={`/create?design=${encodeURIComponent(design.slug)}`}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
                  >
                    Use this
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>

                  {design.previewAvailable ? (
                    <button
                      type="button"
                      onClick={() => setPreviewDesign(design)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)]"
                    >
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Preview
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Optional interactive sample preview modal */}
      {previewDesign ? (
        <ThemeDemoModal
          theme={previewDesign}
          selectLabel="Use this"
          onClose={() => setPreviewDesign(null)}
          onSelect={() => handleUseDesign(previewDesign)}
        />
      ) : null}
    </div>
  );
}