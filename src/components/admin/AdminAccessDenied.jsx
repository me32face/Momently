import Link from 'next/link';
import { ShieldOff } from 'lucide-react';
import { SignOutButton } from '@/components/auth/SignOutButton';

export function AdminAccessDenied({ email }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-4 py-12 text-center">
      <div className="w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--accent)]">
          <ShieldOff className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-3xl font-semibold">Admin access only</h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Your account{email ? ` (${email})` : ''} does not have permission to open this area.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
          >
            Go to Dashboard
          </Link>
          <SignOutButton />
        </div>
      </div>
    </main>
  );
}
