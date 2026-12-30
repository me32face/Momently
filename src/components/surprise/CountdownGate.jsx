'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarClock } from 'lucide-react';
import { getThemeStyle } from '@/lib/themes/applyTheme';
import { OCCASIONS } from '@/lib/constants';
import { ReportButton } from '@/components/surprise/ReportModal';

const OCCASION_LABELS = new Map(OCCASIONS.map((o) => [o.id, o.label]));

function getRemainingParts(targetMs) {
  const diff = Math.max(0, targetMs - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { diff, days, hours, minutes, seconds };
}

/**
 * Shown BEFORE the reveal time. Receives zero message or photo data.
 */
export function CountdownGate({ slug, recipientName, occasion, revealAtIso, theme }) {
  const router = useRouter();
  const targetMs = new Date(revealAtIso).getTime();
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    const update = () => {
      const next = getRemainingParts(targetMs);
      setRemaining(next);
      if (next.diff === 0) {
        router.refresh();
      }
    };

    const initial = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [router, targetMs]);

  const themeVars = theme ? getThemeStyle(theme) : {};
  const occasionLabel = OCCASION_LABELS.get(occasion) || 'Celebration';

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

      <div className="relative z-10 w-full max-w-sm">
        <div
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--theme-accent-soft, #4c351e)',
            color: 'var(--theme-accent, #d9a45f)',
          }}
        >
          <CalendarClock className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1
          className="mt-5 text-4xl font-semibold leading-tight"
          style={{ fontFamily: 'var(--theme-font-display)' }}
        >
          For {recipientName}
        </h1>
        <p className="mt-2 text-sm opacity-80">
          Your surprise is sealed and opens when the countdown ends.
        </p>

        <div className="mt-8 grid grid-cols-4 gap-2">
          {[
            { label: 'Days', value: remaining?.days ?? '—' },
            { label: 'Hours', value: remaining?.hours ?? '—' },
            { label: 'Mins', value: remaining?.minutes ?? '—' },
            { label: 'Secs', value: remaining?.seconds ?? '—' },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border py-3"
              style={{
                backgroundColor: 'var(--theme-surface, #1c1613)',
                borderColor: 'var(--theme-border, #3b2e25)',
              }}
            >
              <p
                className="text-2xl font-semibold tabular-nums"
                style={{ fontFamily: 'var(--theme-font-display)' }}
              >
                {typeof item.value === 'number'
                  ? String(item.value).padStart(2, '0')
                  : item.value}
              </p>
              <p
                className="mt-0.5 text-[10px] uppercase tracking-wider"
                style={{ color: 'var(--theme-muted, #b8a898)' }}
              >
                {item.label}
              </p>
            </div>
          ))}
        </div>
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
