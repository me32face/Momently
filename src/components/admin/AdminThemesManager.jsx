'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { getThemeStyle } from '@/lib/themes/applyTheme';
import { OCCASIONS, TEMPLATES } from '@/lib/constants';

const STATUS_META = {
  approved: {
    label: 'Approved',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Icon: CheckCircle2,
  },
  draft: {
    label: 'Draft',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: Clock,
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-50 text-rose-800 border-rose-200',
    Icon: XCircle,
  },
};

export function AdminThemesManager({ initialThemes = [] }) {
  const [themes, setThemes] = useState(initialThemes);
  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');

  const filtered = filter === 'all' ? themes : themes.filter((t) => t.status === filter);

  async function updateStatus(themeId, status) {
    setBusyId(themeId);
    setError('');

    try {
      const response = await fetch(`/api/admin/themes/${themeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data?.error || 'Could not update theme status.');
        return;
      }

      setThemes((prev) =>
        prev.map((item) => (item.id === themeId ? { ...item, ...data.theme } : item))
      );
    } catch {
      setError('Network error while updating theme.');
    } finally {
      setBusyId(null);
    }
  }

  const templateNameMap = new Map(TEMPLATES.map((t) => [t.id, t.name]));
  const occasionLabelMap = new Map(OCCASIONS.map((o) => [o.id, o.label]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter themes by status">
          {['all', 'draft', 'approved', 'rejected'].map((key) => {
            const count =
              key === 'all' ? themes.length : themes.filter((t) => t.status === key).length;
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
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
          No themes in this status yet.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((theme) => {
            const statusMeta = STATUS_META[theme.status] || STATUS_META.draft;
            const StatusIcon = statusMeta.Icon;
            const themeVars = getThemeStyle(theme);
            const isBusy = busyId === theme.id;

            return (
              <article
                key={theme.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
              >
                {/* Live theme visual preview */}
                <div
                  className="relative flex min-h-48 flex-col justify-between p-5"
                  style={{
                    ...themeVars,
                    backgroundColor: 'var(--theme-bg)',
                    backgroundImage: 'var(--theme-bg-layer)',
                    color: 'var(--theme-text)',
                    borderBottom: '1px solid var(--theme-border)',
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                      style={{
                        backgroundColor: 'var(--theme-accent-soft)',
                        color: 'var(--theme-text)',
                      }}
                    >
                      {templateNameMap.get(theme.templateId) || theme.templateId}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
                    >
                      <StatusIcon className="h-3 w-3" aria-hidden="true" />
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="mt-8">
                    <p
                      className="text-3xl font-semibold leading-none"
                      style={{ fontFamily: 'var(--theme-font-display)' }}
                    >
                      {theme.name}
                    </p>
                    <p
                      className="mt-1.5 text-sm"
                      style={{
                        fontFamily: 'var(--theme-font-script)',
                        color: 'var(--theme-accent)',
                      }}
                    >
                      A private note saved just for you
                    </p>
                    <p
                      className="mt-2 text-xs leading-relaxed"
                      style={{
                        fontFamily: 'var(--theme-font-body)',
                        color: 'var(--theme-muted)',
                      }}
                    >
                      {theme.description || 'Sample body typography preview for this theme.'}
                    </p>
                  </div>
                </div>

                {/* Metadata & moderation controls */}
                <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {['bg', 'surface', 'text', 'accent', 'accentSoft', 'border'].map((key) => (
                        <span
                          key={key}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 text-[10px] text-[var(--muted)]"
                          title={`${key}: ${theme.palette?.[key]}`}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-black/10"
                            style={{ backgroundColor: theme.palette?.[key] }}
                            aria-hidden="true"
                          />
                          {key}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(theme.occasions || []).map((occ) => (
                        <span
                          key={occ}
                          className="rounded-full bg-[var(--surface-elevated)] px-2.5 py-0.5 text-[11px] text-[var(--muted)]"
                        >
                          {occasionLabelMap.get(occ) || occ}
                        </span>
                      ))}
                    </div>

                    <p className="text-xs text-[var(--muted)]">
                      <span className="font-medium text-[var(--text)]">Source:</span>{' '}
                      {theme.source} · {theme.licenseNotes}
                    </p>
                    {theme.reviewedBy ? (
                      <p className="text-[11px] text-[var(--muted)]">
                        Last reviewed by {theme.reviewedBy}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                    {isBusy ? (
                      <Loader2
                        className="h-4 w-4 animate-spin text-[var(--accent)]"
                        aria-label="Updating theme status"
                      />
                    ) : null}
                    <button
                      type="button"
                      disabled={isBusy || theme.status === 'approved'}
                      onClick={() => updateStatus(theme.id, 'approved')}
                      className="rounded-full bg-emerald-700 px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={isBusy || theme.status === 'rejected'}
                      onClick={() => updateStatus(theme.id, 'rejected')}
                      className="rounded-full bg-rose-700 px-3.5 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={isBusy || theme.status === 'draft'}
                      onClick={() => updateStatus(theme.id, 'draft')}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)] disabled:opacity-40"
                    >
                      Move to draft
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
