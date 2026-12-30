'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Play } from 'lucide-react';
import { DesignThumbnail } from '@/components/designs/DesignThumbnail';
import { ThemeDemoModal } from '@/components/themes/ThemeDemoModal';

/**
 * Renders live design cards from the single design catalog on the home page,
 * each with "Preview" (interactive sample modal) and "Use this" (/create?design=...).
 */
export function HomeDesignsGrid({ designs = [] }) {
  const router = useRouter();
  const [previewDesign, setPreviewDesign] = useState(null);

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {designs.map((design) => (
          <article
            key={design.slug}
            className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm transition-shadow hover:shadow-md"
          >
            <DesignThumbnail design={design} className="h-48" />

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <h3 className="font-display text-2xl font-semibold leading-tight text-[var(--text)] sm:text-3xl">
                  {design.name}
                </h3>
                <p className="mt-1 text-xs font-medium text-[var(--accent)]">
                  Suits: {design.suitsLabel}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                  {design.description}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2.5 pt-1">
                <Link
                  href={`/create?design=${encodeURIComponent(design.slug)}`}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-contrast)] transition-opacity hover:opacity-90 sm:text-sm"
                >
                  Use this
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                {design.previewAvailable ? (
                  <button
                    type="button"
                    onClick={() => setPreviewDesign(design)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-semibold text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)] sm:text-sm"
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

      {previewDesign ? (
        <ThemeDemoModal
          theme={previewDesign}
          selectLabel="Use this"
          onClose={() => setPreviewDesign(null)}
          onSelect={() => router.push(`/create?design=${encodeURIComponent(previewDesign.slug)}`)}
        />
      ) : null}
    </>
  );
}