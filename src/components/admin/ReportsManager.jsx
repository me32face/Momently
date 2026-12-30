'use client';

import { useState } from 'react';
import { Ban, CheckCircle2, Loader2, RotateCcw, ShieldAlert } from 'lucide-react';
import { REPORT_REASONS } from '@/lib/constants';

const REASON_LABELS = new Map(REPORT_REASONS.map((r) => [r.id, r.label]));

const STATUS_BADGE = {
  open: 'bg-amber-50 text-amber-800 border-amber-200',
  reviewed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  dismissed: 'bg-stone-100 text-stone-700 border-stone-200',
};

export function AdminReportsManager({ initialReports = [] }) {
  const [reports, setReports] = useState(initialReports);
  const [filter, setFilter] = useState('all');
  const [busyKey, setBusyKey] = useState(null);
  const [error, setError] = useState('');

  const filtered = filter === 'all' ? reports : reports.filter((r) => r.status === filter);

  async function updateReportStatus(reportId, status) {
    setBusyKey(`report:${reportId}`);
    setError('');
    try {
      const response = await fetch(`/api/admin/reports/${reportId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not update report status.');
        return;
      }
      setReports((prev) =>
        prev.map((item) => (item.id === reportId ? { ...item, ...data.report } : item))
      );
    } catch {
      setError('Network error while updating report.');
    } finally {
      setBusyKey(null);
    }
  }

  async function togglePageDisabled(pageId, isDisabled, defaultReason) {
    setBusyKey(`page:${pageId}`);
    setError('');
    try {
      const response = await fetch(`/api/admin/pages/${pageId}/disable`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isDisabled,
          reason: isDisabled ? defaultReason : '',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not update page visibility.');
        return;
      }
      setReports((prev) =>
        prev.map((item) =>
          item.page?.id === pageId
            ? {
                ...item,
                page: {
                  ...item.page,
                  isDisabled: data.page.isDisabled,
                  disabledReason: data.page.disabledReason,
                },
              }
            : item
        )
      );
    } catch {
      setError('Network error while updating page.');
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter reports by status">
        {['all', 'open', 'reviewed', 'dismissed'].map((key) => {
          const count =
            key === 'all' ? reports.length : reports.filter((r) => r.status === key).length;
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
          <ShieldAlert className="mx-auto h-7 w-7 text-[var(--muted)]" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-[var(--text)]">No reports to review</p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Reports submitted from surprise pages will appear here so you can review or disable a
            page.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((report) => {
            const page = report.page;
            const reasonText = REASON_LABELS.get(report.reason) || report.reason;
            const reportBusy = busyKey === `report:${report.id}`;
            const pageBusy = page ? busyKey === `page:${page.id}` : false;

            return (
              <article
                key={report.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text)]">{reasonText}</p>
                    <p className="mt-0.5 text-xs text-[var(--muted)]">
                      Page slug: <code className="rounded bg-[var(--surface-elevated)] px-1.5 py-0.5">{report.slug}</code>
                      {page?.recipientName ? ` · Recipient: ${page.recipientName}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {page?.isDisabled ? (
                      <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-800">
                        Page disabled
                      </span>
                    ) : null}
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${
                        STATUS_BADGE[report.status] || STATUS_BADGE.open
                      }`}
                    >
                      {report.status}
                    </span>
                  </div>
                </div>

                {report.details ? (
                  <p className="mt-3 rounded-xl bg-[var(--bg)] p-3 text-sm leading-relaxed text-[var(--text)]">
                    {report.details}
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                  {reportBusy || pageBusy ? (
                    <Loader2
                      className="h-4 w-4 animate-spin text-[var(--accent)]"
                      aria-label="Updating report"
                    />
                  ) : null}
                  <button
                    type="button"
                    disabled={reportBusy || report.status === 'reviewed'}
                    onClick={() => updateReportStatus(report.id, 'reviewed')}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    Mark reviewed
                  </button>
                  <button
                    type="button"
                    disabled={reportBusy || report.status === 'dismissed'}
                    onClick={() => updateReportStatus(report.id, 'dismissed')}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] hover:bg-[var(--surface-elevated)] disabled:opacity-40"
                  >
                    Dismiss
                  </button>

                  {page ? (
                    page.isDisabled ? (
                      <button
                        type="button"
                        disabled={pageBusy}
                        onClick={() => togglePageDisabled(page.id, false, '')}
                        className="ml-auto inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100 disabled:opacity-40"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Re-enable page
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={pageBusy}
                        onClick={() =>
                          togglePageDisabled(
                            page.id,
                            true,
                            `Disabled after report: ${reasonText}`
                          )
                        }
                        className="ml-auto inline-flex items-center gap-1 rounded-full bg-rose-700 px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 disabled:opacity-40"
                      >
                        <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                        Disable page
                      </button>
                    )
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
