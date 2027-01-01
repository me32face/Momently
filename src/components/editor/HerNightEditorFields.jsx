'use client';

import { Plus, Trash2 } from 'lucide-react';
import { LIMITS } from '@/lib/constants';
import { DEFAULT_HER_NIGHT_CONFIG } from '@/lib/validation/page';

/**
 * Shared editable fields for the "Her Night" partner birthday template.
 * All placeholders are instructional hints only — values start empty and
 * demo content is never saved into a user's page.
 */
export function HerNightEditorFields({ value, onChange }) {
  const cfg = {
    ...DEFAULT_HER_NIGHT_CONFIG,
    ...(value || {}),
    promises: Array.isArray(value?.promises) ? value.promises : [],
  };

  function patch(updates) {
    onChange({ ...cfg, ...updates });
  }

  function updatePromise(idx, text) {
    const next = cfg.promises.map((item, i) => (i === idx ? text : item));
    patch({ promises: next });
  }

  function addPromise() {
    if (cfg.promises.length >= LIMITS.MAX_PROMISES_PER_PAGE) return;
    patch({ promises: [...cfg.promises, ''] });
  }

  function removePromise(idx) {
    patch({ promises: cfg.promises.filter((_, i) => i !== idx) });
  }

  return (
    <div className="space-y-4 border-t border-[var(--border)] pt-4">
      <div>
        <h3 className="font-display text-xl font-semibold">Her Night scenes &amp; games</h3>
        <p className="text-xs text-[var(--muted)]">
          Leave any line blank to use a gentle default greeting, or write every word yourself.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-medium text-[var(--muted)]">
          Her nickname (gold script greeting)
          <input
            type="text"
            maxLength={80}
            value={cfg.nickname}
            onChange={(e) => patch({ nickname: e.target.value })}
            placeholder="Uses recipient name if blank"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--muted)]">
          Opening dark sky line
          <input
            type="text"
            maxLength={LIMITS.MAX_HER_NIGHT_LINE_LENGTH}
            value={cfg.lockedLine}
            onChange={(e) => patch({ lockedLine: e.target.value })}
            placeholder="Someone made tonight for you."
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--muted)]">
          Sky lantern line
          <input
            type="text"
            maxLength={LIMITS.MAX_HER_NIGHT_LINE_LENGTH}
            value={cfg.lanternLine}
            onChange={(e) => patch({ lanternLine: e.target.value })}
            placeholder="Before you make a wish…"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--muted)]">
          Catch-hearts unlock note
          <input
            type="text"
            maxLength={LIMITS.MAX_CAPTION_LENGTH}
            value={cfg.heartsMessage}
            onChange={(e) => patch({ heartsMessage: e.target.value })}
            placeholder="Unlocked after catching 10 hearts"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--muted)]">
          Cake wish prompt
          <input
            type="text"
            maxLength={LIMITS.MAX_HER_NIGHT_LINE_LENGTH}
            value={cfg.wishPrompt}
            onChange={(e) => patch({ wishPrompt: e.target.value })}
            placeholder="Make a wish…"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--muted)]">
          After candles blow out
          <input
            type="text"
            maxLength={LIMITS.MAX_HER_NIGHT_LINE_LENGTH}
            value={cfg.wishDoneText}
            onChange={(e) => patch({ wishDoneText: e.target.value })}
            placeholder="May every quiet wish come true."
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--muted)]">
          Ending opening line
          <input
            type="text"
            maxLength={LIMITS.MAX_HER_NIGHT_LINE_LENGTH}
            value={cfg.endingLeadIn}
            onChange={(e) => patch({ endingLeadIn: e.target.value })}
            placeholder="Every star, every photo, every wish…"
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--muted)]">
          Ending bridge line
          <input
            type="text"
            maxLength={LIMITS.MAX_HER_NIGHT_LINE_LENGTH}
            value={cfg.endingBridge}
            onChange={(e) => patch({ endingBridge: e.target.value })}
            placeholder="…they all lead back to you."
            className="mt-1.5 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
          />
        </label>
      </div>

      {/* Promises inside the ribboned gift box (up to 3) */}
      <div className="space-y-2.5 border-t border-[var(--border)]/70 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[var(--muted)]">
              Open when you smile (promises)
            </p>
            <p className="text-[11px] text-[var(--muted)]">
              Slips that rise out of the gift box · Up to {LIMITS.MAX_PROMISES_PER_PAGE}
            </p>
          </div>
          <span className="rounded-full bg-[var(--surface-elevated)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--muted)]">
            {cfg.promises.length} / {LIMITS.MAX_PROMISES_PER_PAGE}
          </span>
        </div>

        {cfg.promises.map((promise, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <span className="w-5 shrink-0 text-center text-xs font-medium text-[var(--muted)]">
              {idx + 1}.
            </span>
            <input
              type="text"
              maxLength={LIMITS.MAX_PROMISE_LENGTH}
              value={promise}
              onChange={(e) => updatePromise(idx, e.target.value)}
              placeholder="Write a small promise for the year ahead"
              className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
            />
            <button
              type="button"
              onClick={() => removePromise(idx)}
              aria-label={`Remove promise ${idx + 1}`}
              className="rounded-lg p-2 text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}

        <button
          type="button"
          disabled={cfg.promises.length >= LIMITS.MAX_PROMISES_PER_PAGE}
          onClick={addPromise}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)] disabled:opacity-45"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add a promise
        </button>
      </div>

      {/* Interactive tasks toggles */}
      <div className="space-y-2 border-t border-[var(--border)]/70 pt-3">
        <p className="text-xs font-medium text-[var(--muted)]">Interactive games (all skippable)</p>
        <div className="flex flex-col gap-2 text-xs text-[var(--text)] sm:flex-row sm:flex-wrap sm:gap-4">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={cfg.enableHeartsTask}
              onChange={(e) => patch({ enableHeartsTask: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Catch 10 falling hearts
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={cfg.enableScratchTask}
              onChange={(e) => patch({ enableScratchTask: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Scratch secret photo
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={cfg.enablePuzzleTask}
              onChange={(e) => patch({ enablePuzzleTask: e.target.checked })}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            3×3 photo puzzle
          </label>
        </div>
        <p className="text-[11px] text-[var(--muted)]">
          In the photos section below, tag which uploaded photo is “The day I knew”, the
          “Secret scratch photo”, or the “Puzzle photo”.
        </p>
      </div>
    </div>
  );
}
