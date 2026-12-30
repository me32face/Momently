'use client';

import { useState } from 'react';
import { Check, HardDrive, ImageIcon, Layers, Loader2, Users } from 'lucide-react';
import { LIMITS } from '@/lib/constants';

function formatBytes(bytes) {
  const safe = Number(bytes) || 0;
  if (safe < 1024) return `${safe} B`;
  if (safe < 1024 * 1024) return `${(safe / 1024).toFixed(1)} KB`;
  if (safe < 1024 * 1024 * 1024) return `${(safe / (1024 * 1024)).toFixed(2)} MB`;
  return `${(safe / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function AdminUsersManager({ initialTotals, initialUsers = [] }) {
  const [users, setUsers] = useState(initialUsers);
  const [drafts, setDrafts] = useState(() =>
    Object.fromEntries(
      initialUsers.map((u) => [
        u.id,
        { pageLimit: String(u.pageLimit), totalPhotoLimit: String(u.totalPhotoLimit) },
      ])
    )
  );
  const [busyId, setBusyId] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [error, setError] = useState('');

  function updateDraft(userId, field, value) {
    setDrafts((prev) => ({
      ...prev,
      [userId]: { ...prev[userId], [field]: value },
    }));
  }

  async function saveLimits(userId) {
    const draft = drafts[userId];
    if (!draft) return;

    setBusyId(userId);
    setSavedId(null);
    setError('');

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageLimit: Number(draft.pageLimit),
          totalPhotoLimit: Number(draft.totalPhotoLimit),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not update user limits.');
        return;
      }

      setUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? {
                ...u,
                pageLimit: data.user.pageLimit,
                totalPhotoLimit: data.user.totalPhotoLimit,
              }
            : u
        )
      );
      setSavedId(userId);
      window.setTimeout(() => setSavedId((curr) => (curr === userId ? null : curr)), 2500);
    } catch {
      setError('Network error while saving limits.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Global summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <Users className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
            {initialTotals.totalUsers}
          </p>
          <p className="text-xs text-[var(--muted)]">Users</p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <Layers className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
            {initialTotals.totalPages}
          </p>
          <p className="text-xs text-[var(--muted)]">Total pages</p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <ImageIcon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
            {initialTotals.totalPhotos}
          </p>
          <p className="text-xs text-[var(--muted)]">Total photos</p>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <HardDrive className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
          <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
            {formatBytes(initialTotals.totalStorageBytes)}
          </p>
          <p className="text-xs text-[var(--muted)]">Total storage</p>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </div>
      ) : null}

      {/* Per-user table cards */}
      <div className="space-y-3">
        {users.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
            No users yet.
          </div>
        ) : (
          users.map((u) => {
            const draft = drafts[u.id] || {
              pageLimit: String(u.pageLimit),
              totalPhotoLimit: String(u.totalPhotoLimit),
            };
            const busy = busyId === u.id;
            const saved = savedId === u.id;

            return (
              <article
                key={u.id}
                className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[var(--text)]">
                    {u.name || u.email}
                  </p>
                  <p className="truncate text-xs text-[var(--muted)]">{u.email}</p>
                  <div className="mt-2 flex flex-wrap gap-3 text-xs text-[var(--muted)]">
                    <span>
                      Pages: <strong className="text-[var(--text)]">{u.pageCount}</strong> /{' '}
                      {u.pageLimit}
                    </span>
                    <span>
                      Photos: <strong className="text-[var(--text)]">{u.photoCount}</strong> /{' '}
                      {u.totalPhotoLimit}
                    </span>
                    <span>
                      Storage:{' '}
                      <strong className="text-[var(--text)]">{formatBytes(u.totalBytes)}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-end gap-2">
                  <label className="text-[11px] font-medium text-[var(--muted)]">
                    Page limit
                    <input
                      type="number"
                      min={1}
                      max={LIMITS.ABSOLUTE_MAX_PAGES_PER_USER}
                      value={draft.pageLimit}
                      onChange={(e) => updateDraft(u.id, 'pageLimit', e.target.value)}
                      className="mt-1 block w-20 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-sm text-[var(--text)]"
                    />
                  </label>

                  <label className="text-[11px] font-medium text-[var(--muted)]">
                    Photo limit
                    <input
                      type="number"
                      min={1}
                      max={LIMITS.ABSOLUTE_MAX_PHOTOS_PER_USER}
                      value={draft.totalPhotoLimit}
                      onChange={(e) => updateDraft(u.id, 'totalPhotoLimit', e.target.value)}
                      className="mt-1 block w-24 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-sm text-[var(--text)]"
                    />
                  </label>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => saveLimits(u.id)}
                    className="inline-flex h-[34px] items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 text-xs font-medium text-[var(--accent-contrast)] hover:opacity-90 disabled:opacity-50"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        Saving…
                      </>
                    ) : saved ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Saved
                      </>
                    ) : (
                      'Save'
                    )}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
