import { Loader2 } from 'lucide-react';

export function PageLoader({ label = 'Loading…', dark = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex min-h-dvh flex-col items-center justify-center gap-3 px-4 ${
        dark ? 'bg-[#120f0d] text-[#f6efe4]' : 'bg-[var(--bg)] text-[var(--text)]'
      }`}
    >
      <Loader2
        className={`h-6 w-6 animate-spin ${dark ? 'text-[#d9a45f]' : 'text-[var(--accent)]'}`}
        aria-hidden="true"
      />
      <p className={`text-sm ${dark ? 'text-[#b8a898]' : 'text-[var(--muted)]'}`}>{label}</p>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="min-h-dvh bg-[var(--bg)] text-[var(--text)]"
    >
      <div className="h-14 border-b border-[var(--border)] bg-[var(--bg)]" />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
        <div className="space-y-2">
          <div className="h-3 w-28 animate-pulse rounded bg-[var(--surface-elevated)]" />
          <div className="h-9 w-52 animate-pulse rounded-lg bg-[var(--surface-elevated)]" />
          <div className="h-4 w-44 animate-pulse rounded bg-[var(--surface-elevated)]" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="h-3 w-32 animate-pulse rounded bg-[var(--surface-elevated)]" />
              <div className="h-6 w-40 animate-pulse rounded bg-[var(--surface-elevated)]" />
              <div className="h-4 w-full animate-pulse rounded bg-[var(--surface-elevated)]" />
              <div className="flex gap-2 pt-3">
                <div className="h-7 w-16 animate-pulse rounded-full bg-[var(--surface-elevated)]" />
                <div className="h-7 w-20 animate-pulse rounded-full bg-[var(--surface-elevated)]" />
                <div className="h-7 w-14 animate-pulse rounded-full bg-[var(--surface-elevated)]" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export function EditorSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading editor"
      className="min-h-dvh bg-[var(--bg)] text-[var(--text)]"
    >
      <div className="h-14 border-b border-[var(--border)] bg-[var(--bg)]" />
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:py-8">
        <div className="space-y-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="h-6 w-44 animate-pulse rounded bg-[var(--surface-elevated)]" />
              <div className="h-10 w-full animate-pulse rounded-xl bg-[var(--surface-elevated)]" />
              <div className="h-10 w-3/4 animate-pulse rounded-xl bg-[var(--surface-elevated)]" />
            </div>
          ))}
        </div>
        <div className="hidden lg:block">
          <div className="mx-auto h-[580px] w-full max-w-[360px] animate-pulse rounded-[28px] border border-[var(--border)] bg-[var(--surface-elevated)]" />
        </div>
      </main>
    </div>
  );
}
