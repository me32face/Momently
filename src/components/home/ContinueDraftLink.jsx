'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FileEdit } from 'lucide-react';
import { loadDraftFields, loadDraftPhotos } from '@/lib/client/draftStore';

function hasMeaningfulDraft(fields, photoCount) {
  if (photoCount > 0) return true;
  if (!fields) return false;
  if (fields.recipientName?.trim()) return true;
  if (fields.senderName?.trim()) return true;
  if (fields.headline?.trim()) return true;
  if (fields.message?.trim()) return true;
  if (fields.finalRevealText?.trim()) return true;
  if (Array.isArray(fields.reasons) && fields.reasons.some((r) => r && r.trim())) return true;
  return false;
}

/**
 * Checks localStorage + IndexedDB (read-only) for an unfinished draft
 * and shows a subtle "Continue your draft" link for returning visitors.
 */
export function ContinueDraftLink() {
  const [draftSummary, setDraftSummary] = useState(null);

  useEffect(() => {
    let active = true;

    async function checkDraft() {
      const fields = loadDraftFields();
      const photos = await loadDraftPhotos();
      if (!active) return;

      if (hasMeaningfulDraft(fields, photos.length)) {
        setDraftSummary({
          recipientName: fields?.recipientName?.trim() || '',
        });
      }
    }

    checkDraft();
    return () => {
      active = false;
    };
  }, []);

  if (!draftSummary) return null;

  return (
    <div className="mt-4 flex justify-center lg:justify-start">
      <Link
        href="/create"
        className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text)] shadow-xs transition-colors hover:bg-[var(--surface-elevated)]"
      >
        <FileEdit className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <span className="truncate">
          Continue your draft
          {draftSummary.recipientName ? ` for ${draftSummary.recipientName}` : ''}
        </span>
        <ArrowRight className="h-3 w-3 shrink-0 text-[var(--muted)]" aria-hidden="true" />
      </Link>
    </div>
  );
}