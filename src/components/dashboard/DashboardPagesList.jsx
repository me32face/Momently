'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Eye, ImageIcon, Loader2, Lock, Pencil, Plus, Share2, Sparkles, Trash2 } from 'lucide-react';
import { OCCASIONS, TEMPLATES } from '@/lib/constants';

const OCCASION_LABELS = new Map(OCCASIONS.map((o) => [o.id, o.label]));
const TEMPLATE_LABELS = new Map(TEMPLATES.map((t) => [t.id, t.name]));

export function DashboardPagesList({ initialPages = [], createdSlug = '', quota = null }) {
  const [pages, setPages] = useState(initialPages);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [error, setError] = useState('');

  const pageLimit = quota?.pageLimit ?? 3;
  const totalPhotoLimit = quota?.totalPhotoLimit ?? 60;
  const totalPhotosUsed = pages.reduce((sum, p) => sum + (p.photoCount || 0), 0);
  const atPageLimit = pages.length >= pageLimit;
  const atPhotoLimit = totalPhotosUsed >= totalPhotoLimit;

  async function handleDelete(pageId) {
    setDeletingId(pageId);
    setError('');
    try {
      const response = await fetch(`/api/pages/${pageId}`, { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not delete page.');
        return;
      }
      setPages((prev) => prev.filter((item) => item.id !== pageId));
      setConfirmId(null);
    } catch {
      setError('Network error while deleting page.');
    } finally {
      setDeletingId(null);
    }
  }

  if (pages.length === 0) {
    return (
      <section className="mt-8 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--accent)]">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 font-display text-3xl font-semibold">No surprise pages yet</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--muted)]">
          Pick an occasion, write a note, add up to 10 private photos, and lock it with a passcode
          to share with someone you love.
        </p>
        <div className="mt-6">
          <Link
            href="/create"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create your first page
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-8 space-y-4">
      {createdSlug ? (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          Your surprise page is published and locked with your passcode. Tap <strong>Share</strong>{' '}
          to copy the link, send it on WhatsApp, or download the QR code.
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold">
            Your pages ({pages.length} / {pageLimit})
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Total photos used: {totalPhotosUsed} / {totalPhotoLimit}
          </p>
        </div>
        {atPageLimit ? (
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-medium text-amber-900">
            Page limit reached ({pageLimit}/{pageLimit})
          </span>
        ) : (
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New page
          </Link>
        )}
      </div>

      {atPageLimit ? (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900"
        >
          You’ve reached your limit of <strong>{pageLimit} pages</strong>. Delete an older page if
          you’d like to make a new one.
        </div>
      ) : null}

      {atPhotoLimit ? (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900"
        >
          You’ve reached your account limit of <strong>{totalPhotoLimit} photos</strong> across
          your pages. Remove a photo before uploading new ones.
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {pages.map((page) => {
          const isBusy = deletingId === page.id;
          const isConfirming = confirmId === page.id;

          return (
            <article
              key={page.id}
              className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[var(--muted)]">
                      {OCCASION_LABELS.get(page.occasion) || page.occasion} ·{' '}
                      {TEMPLATE_LABELS.get(page.templateId) || page.templateId}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold leading-tight">
                      For {page.recipientName}
                    </h3>
                  </div>
                  {page.isDisabled ? (
                    <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-800">
                      Disabled
                    </span>
                  ) : null}
                </div>

                {page.headline ? (
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--muted)]">{page.headline}</p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--muted)]">
                  <span className="inline-flex items-center gap-1">
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    {page.photoCount}
                    {page.photoLimit > 10 ? ` / ${page.photoLimit}` : ''} photo
                    {page.photoCount === 1 && page.photoLimit <= 10 ? '' : 's'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Passcode locked
                  </span>
                  {page.showCountdown && page.revealAt ? (
                    <span>Countdown set</span>
                  ) : null}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/share/${page.id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3 py-1 text-xs font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
                  >
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Share
                  </Link>
                  <Link
                    href={`/preview/${page.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Preview
                  </Link>
                  <Link
                    href={`/edit/${page.id}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3 py-1 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)]"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </Link>
                </div>

                {isConfirming ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(page.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-rose-700 px-3 py-1 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          Deleting…
                        </>
                      ) : (
                        'Confirm delete'
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setConfirmId(null)}
                      className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-elevated)]"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmId(page.id)}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
