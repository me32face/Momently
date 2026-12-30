'use client';

import { Plus, Trash2 } from 'lucide-react';
import { LIMITS } from '@/lib/constants';

/**
 * Dynamic short-notes editor reused for Blush Love Story ("Reasons I love you")
 * and Year Rewind ("Thank-you notes").
 */
export function ReasonsEditor({
  reasons = [],
  onChange,
  title = 'Reasons I love you (flip cards)',
  subtitle,
  placeholder = 'e.g. Your laugh makes even rainy Mondays feel bright.',
  addLabel = 'Add a reason',
}) {
  const items = Array.isArray(reasons) ? reasons : [];
  const helperText =
    subtitle || `Short notes they can tap to flip open · Up to ${LIMITS.MAX_REASONS_PER_PAGE}`;

  function handleUpdate(index, value) {
    const next = items.map((item, idx) => (idx === index ? value : item));
    onChange(next);
  }

  function handleAdd() {
    if (items.length >= LIMITS.MAX_REASONS_PER_PAGE) return;
    onChange([...items, '']);
  }

  function handleRemove(index) {
    onChange(items.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-3 border-t border-[var(--border)] pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-[var(--muted)]">{title}</p>
          <p className="text-[11px] text-[var(--muted)]">{helperText}</p>
        </div>

        <span className="rounded-full bg-[var(--surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
          {items.length} / {LIMITS.MAX_REASONS_PER_PAGE}
        </span>
      </div>

      {items.length > 0 ? (
        <div className="space-y-2">
          {items.map((reason, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="w-6 shrink-0 text-center text-xs font-medium text-[var(--muted)]">
                {idx + 1}.
              </span>
              <input
                type="text"
                maxLength={LIMITS.MAX_REASON_LENGTH}
                value={reason}
                onChange={(e) => handleUpdate(idx, e.target.value)}
                placeholder={placeholder}
                className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                aria-label={`Remove note ${idx + 1}`}
                className="rounded-lg p-2 text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <button
        type="button"
        disabled={items.length >= LIMITS.MAX_REASONS_PER_PAGE}
        onClick={handleAdd}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-45"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        {addLabel}
      </button>
    </div>
  );
}
