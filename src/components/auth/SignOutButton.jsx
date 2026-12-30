import { LogOut } from 'lucide-react';
import { signOut } from '@/auth';

export function SignOutButton({ className = '' }) {
  return (
    <form
      action={async () => {
        'use server';
        await signOut({ redirectTo: '/' });
      }}
    >
      <button
        type="submit"
        className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)] ${className}`}
      >
        <LogOut className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />
        Sign out
      </button>
    </form>
  );
}
