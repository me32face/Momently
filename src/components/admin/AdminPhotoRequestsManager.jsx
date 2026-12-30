'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, ImagePlus, Loader2, XCircle } from 'lucide-react';
import { LIMITS } from '@/lib/constants';

const STATUS_BADGE = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  rejected: 'bg-rose-50 text-rose-800 border-rose-200',
};

export function AdminPhotoRequestsManager({ initialRequests = [] }) {
  const [requests, setRequests] = useState(initialRequests);
  const [filter, setFilter] = useState('pending');
  const [notes, setNotes] = useState({});
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const filtered = filter === 'all' ? requests : requests.filter((r) => r.status === filter);

  async function reviewRequest(reqItem, status) {
    setBusyId(reqItem.id);
    setError('');
    try {
      const response = await fetch(`/api/admin/photo-limit-requests/${reqItem.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          adminNote: (notes[reqItem.id] || '').trim(),
          approvedLimit: status === 'approved' ? reqItem.requestedLimit : undefined,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not update request.');
        return;
      }

      setRequests((prev) =>
        prev.map((item) =>
          item.id === reqItem.id
            ? {
                ...item,
                ...data.request,
                page: item.page ? { ...item.page, photoLimit: data.photoLimit } : item.page,
              }
            : item
        )
      );
    } catch {
      setError('Network error while reviewing request.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter photo requests">
        {['pending', 'approved', 'rejected', 'all'].map((key) => {
          const count =
            key === 'all' ? requests.length : requests.filter((r) => r.status === key).length;
          const active = filter === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-elevated)]'
              }`}
            >
              {key} ({count})
            </button>
          );
        })}
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-10 text-center">
          <ImagePlus className="mx-auto h-7 w-7 text-[var(--muted)]" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-[var(--text)]">No requests in this view</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            When an owner asks for more than {LIMITS.MAX_PHOTOS_PER_PAGE} photos (up to{' '}
            {LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE}), their request will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((reqItem) => {
            const busy = busyId === reqItem.id;
            return (
              <article
                key={reqItem.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[var(--text)]">
                      {reqItem.page?.recipientName
                        ? `For ${reqItem.page.recipientName}`
                        : `Page ${reqItem.pageId}`}
                      <span className="ml-2 font-normal text-[var(--muted)]">
                        {reqItem.currentLimit} → <strong>{reqItem.requestedLimit} photos</strong>
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      {reqItem.owner?.email || 'Unknown owner'}
                      {reqItem.page
                        ? ` · Currently ${reqItem.page.photoCount} / ${reqItem.page.photoLimit} photos`
                        : ''}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                      STATUS_BADGE[reqItem.status] || STATUS_BADGE.pending
                    }`}
                  >
                    {reqItem.status === 'approved' ? (
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    ) : reqItem.status === 'rejected' ? (
                      <XCircle className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <Clock className="h-3 w-3" aria-hidden="true" />
                    )}
                    {reqItem.status}
                  </span>
                </div>

                <p className="mt-3 rounded-xl bg-[var(--bg)] p-3 text-sm leading-relaxed text-[var(--text)]">
                  {reqItem.reason}
                </p>

                {reqItem.status === 'pending' ? (
                  <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-3">
                    <input
                      type="text"
                      maxLength={300}
                      value={notes[reqItem.id] || ''}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [reqItem.id]: e.target.value }))
                      }
                      placeholder="Optional note to owner (shown with your decision)"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--text)]"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      {busy ? (
                        <Loader2
                          className="h-4 w-4 animate-spin text-[var(--accent)]"
                          aria-label="Updating request"
                        />
                      ) : null}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => reviewRequest(reqItem, 'approved')}
                        className="rounded-full bg-emerald-700 px-4 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-45"
                      >
                        Approve ({reqItem.requestedLimit} photos)
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => reviewRequest(reqItem, 'rejected')}
                        className="rounded-full bg-rose-700 px-4 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-45"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ) : reqItem.adminNote ? (
                  <p className="mt-3 text-xs text-[var(--muted)]">
                    <span className="font-medium text-[var(--text)]">Note:</span>{' '}
                    {reqItem.adminNote}
                  </p>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
