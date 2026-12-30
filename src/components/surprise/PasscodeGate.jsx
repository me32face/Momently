'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { getThemeStyle } from '@/lib/themes/applyTheme';
import { OCCASIONS } from '@/lib/constants';
import { ReportButton } from '@/components/surprise/ReportModal';

const OCCASION_LABELS = new Map(OCCASIONS.map((o) => [o.id, o.label]));

/**
 * Passcode gate shown before unlocking. Receives zero message or photo data.
 */
export function PasscodeGate({ slug, recipientName, occasion, theme }) {
  const router = useRouter();
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const themeVars = theme ? getThemeStyle(theme) : {};
  const occasionLabel = OCCASION_LABELS.get(occasion) || 'Celebration';

  async function handleSubmit(event) {
    event.preventDefault();
    if (!passcode.trim()) {
      setError('Please enter the passcode.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const response = await fetch(`/api/surprise/${encodeURIComponent(slug)}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'That passcode is not quite right.');
        return;
      }

      setPasscode('');
      router.refresh();
    } catch {
      setError('Could not check the passcode right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main
      className="relative flex min-h-dvh flex-col items-center justify-between px-5 py-8 text-center"
      style={{
        ...themeVars,
        backgroundColor: 'var(--theme-bg, #120f0d)',
        backgroundImage:
          'var(--theme-bg-secondary, linear-gradient(180deg, #17120f 0%, #100d0b 100%))',
        color: 'var(--theme-text, #f6efe4)',
        fontFamily: 'var(--theme-font-body)',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'var(--theme-bg-layer, radial-gradient(circle at 50% 24%, rgba(217,164,95,0.2) 0%, rgba(18,15,13,0) 62%))',
        }}
      />

      <p
        className="relative z-10 text-xs uppercase tracking-[0.2em]"
        style={{ color: 'var(--theme-muted, #b8a898)' }}
      >
        {occasionLabel}
      </p>

      <div
        className="relative z-10 w-full max-w-sm rounded-2xl border p-6 shadow-2xl"
        style={{
          backgroundColor: 'var(--theme-surface, #1c1613)',
          borderColor: 'var(--theme-border, #3b2e25)',
        }}
      >
        <div
          className="mx-auto flex h-11 w-11 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--theme-accent-soft, #4c351e)',
            color: 'var(--theme-accent, #d9a45f)',
          }}
        >
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>

        <h1
          className="mt-4 text-3xl font-semibold leading-tight"
          style={{ fontFamily: 'var(--theme-font-display)' }}
        >
          For {recipientName}
        </h1>
        <p
          className="mt-1.5 text-xs leading-relaxed"
          style={{ color: 'var(--theme-muted, #b8a898)' }}
        >
          Enter the secret passcode shared with you to open this surprise.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3 text-left">
          <div className="relative">
            <input
              type={showPasscode ? 'text' : 'password'}
              autoComplete="off"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter passcode"
              aria-label="Passcode"
              className="w-full rounded-xl border px-3.5 py-2.5 pr-10 text-sm outline-none"
              style={{
                backgroundColor: 'var(--theme-bg, #120f0d)',
                borderColor: 'var(--theme-border, #3b2e25)',
                color: 'var(--theme-text, #f6efe4)',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPasscode((prev) => !prev)}
              aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-70 hover:opacity-100"
            >
              {showPasscode ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-rose-400/30 bg-rose-950/50 px-3 py-2 text-xs text-rose-200"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{
              backgroundColor: 'var(--theme-accent, #d9a45f)',
              color: 'var(--theme-accent-contrast, #14100d)',
            }}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Checking…
              </>
            ) : (
              'Open surprise'
            )}
          </button>
        </form>
      </div>

      <div
        className="relative z-10 flex items-center gap-3 text-[10px]"
        style={{ color: 'var(--theme-muted, #b8a898)' }}
      >
        <span>Made privately with Momently</span>
        <ReportButton slug={slug} />
      </div>
    </main>
  );
}
