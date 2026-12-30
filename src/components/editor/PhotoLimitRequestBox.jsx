'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { LIMITS } from '@/lib/constants';

export function PhotoLimitRequestBox({ pageId, currentLimit, initialRequest = null }) {
  const [latestRequest, setLatestRequest] = useState(initialRequest);
  const [openForm, setOpenForm] = useState(false);
  const [requestedLimit, setRequestedLimit] = useState(
    Math.min(LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE, currentLimit + 10)
  );
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const canRequestMore = currentLimit < LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE;
  const hasPending = latestRequest?.status === 'pending';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!reason.trim() || reason.trim().length < 5) {
      setError('Please add a short reason (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`/api/pages/${pageId}/photo-limit-request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestedLimit: Number(requestedLimit),
          reason: reason.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not send request.');
        return;
      }

      setLatestRequest(data.request);
      setReason('');
      setOpenForm(false);
    } catch {
      setError('Could not send your request right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-[var(--text)]">
            Photo limit: {currentLimit} (max {LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE})
          </p>
          <p className="text-[11px] text-[var(--muted)]">
            Need more room for a big story? Request an increase below.
          </p>
        </div>

        {canRequestMore && !hasPending && !openForm ? (
          <button
            type="button"
            onClick={() => setOpenForm(true)}
            className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
          >
            Request more photos
          </button>
        ) : null}
      </div>

      {latestRequest ? (
        <div
          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
            latestRequest.status === 'approved'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : latestRequest.status === 'rejected'
                ? 'border-rose-200 bg-rose-50 text-rose-900'
                : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {latestRequest.status === 'approved' ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : latestRequest.status === 'rejected' ? (
            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          )}
          <div>
            <p className="font-medium capitalize">
              Request for {latestRequest.requestedLimit} photos: {latestRequest.status}
            </p>
            {latestRequest.status === 'pending' ? (
              <p className="mt-0.5 opacity-85">We’ll review your request soon.</p>
            ) : latestRequest.adminNote ? (
              <p className="mt-0.5 opacity-90">{latestRequest.adminNote}</p>
            ) : null}
          </div>
        </div>
      ) : null}

      {openForm && canRequestMore && !hasPending ? (
        <form onSubmit={handleSubmit} className="space-y-3 border-t border-[var(--border)] pt-3">
          {error ? (
            <p role="alert" className="text-xs text-rose-700">
              {error}
            </p>
          ) : null}

          <label className="block text-xs font-medium text-[var(--muted)]">
            How many photos do you need? ({currentLimit + 1}–{LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE})
            <input
              type="number"
              min={currentLimit + 1}
              max={LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE}
              value={requestedLimit}
              onChange={(e) => setRequestedLimit(e.target.value)}
              className="mt-1 w-28 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--text)]"
            />
          </label>

          <label className="block text-xs font-medium text-[var(--muted)]">
            Why do you need more photos?
            <textarea
              rows={2}
              maxLength={500}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Celebrating 10 years together and want to include each year."
              className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-1.5 text-xs font-medium text-[var(--accent-contrast)] disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Sending…
                </>
              ) : (
                'Send request'
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenForm(false);
                setError('');
              }}
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--muted)]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
