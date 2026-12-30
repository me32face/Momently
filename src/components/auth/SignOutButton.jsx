import { LogOut } from 'lucide-react';
import { signOut } from '@/auth';
import { SubmitButton } from '@/components/ui/SubmitButton';

export function SignOutButton({ className = '' }) {
  return (
    <form
      action={async () => {
        'use server';
        await signOut({ redirectTo: '/' });
      }}
    >
      <SubmitButton
        pendingText="Signing out…"
        icon={<LogOut className="h-4 w-4 text-[var(--muted)]" aria-hidden="true" />}
        className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)] ${className}`}
      >
        Sign out
      </SubmitButton>
    </form>
  );
}
