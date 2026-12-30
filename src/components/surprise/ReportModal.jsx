'use client';

import { useState } from 'react';
import { Flag, Loader2, X } from 'lucide-react';
import { REPORT_REASONS } from '@/lib/constants';

export function ReportButton({ slug, subtle = true }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState(REPORT_REASONS[0].id);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const response = await fetch(`/api/surprise/${encodeURIComponent(slug)}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason, details: details.trim() }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not send report. Please try again.');
        return;
      }
      setDone(true);
    } catch {
      setError('Could not send report right now.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDone(false);
          setError('');
          setOpen(true);
        }}
        className={
          subtle
            ? 'inline-flex items-center gap-1 underline-offset-2 opacity-80 hover:underline hover:opacity-100'
            : 'inline-flex items-center gap-1.5 rounded-full border border-current/25 px-3 py-1 text-xs opacity-80 hover:opacity-100'
        }
      >
        <Flag className="h-3 w-3" aria-hidden="true" />
        Report
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 text-left text-[var(--text)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 id="report-dialog-title" className="font-display text-2xl font-semibold">
                  Report this page
                </h2>
                <p className="mt-0.5 text-xs text-[var(--muted)]">
                  Let us know if something here is harmful or shared without permission.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close report dialog"
                className="rounded-full p-1 text-[var(--muted)] hover:bg-[var(--surface-elevated)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {done ? (
              <div className="mt-4 space-y-4">
                <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-900">
                  Thank you for letting us know. Our team will review this page promptly.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="w-full rounded-full bg-[var(--accent)] py-2.5 text-xs font-medium text-[var(--accent-contrast)]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                {error ? (
                  <p
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
                  >
                    {error}
                  </p>
                ) : null}

                <label className="block text-xs font-medium text-[var(--muted)]">
                  Reason
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
                  >
                    {REPORT_REASONS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block text-xs font-medium text-[var(--muted)]">
                  Details (optional)
                  <textarea
                    rows={3}
                    maxLength={800}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share anything that helps us review this."
                    className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
                  />
                </label>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-full border border-[var(--border)] px-4 py-2 text-xs font-medium text-[var(--muted)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 rounded-full bg-rose-700 px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        Sending…
                      </>
                    ) : (
                      'Send report'
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
