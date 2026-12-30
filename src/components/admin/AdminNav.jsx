import Link from 'next/link';
import { ShieldAlert, Palette, LayoutDashboard, ImagePlus, Users } from 'lucide-react';
import { SignOutButton } from '@/components/auth/SignOutButton';

export function AdminNav({ activeTab = 'themes', userEmail }) {
  const linkBase =
    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors';
  const activeClass = 'bg-[var(--accent)] text-[var(--accent-contrast)]';
  const idleClass =
    'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-elevated)]';

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
              Momently
            </Link>
            <span className="ml-2 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--muted)]">
              Admin
            </span>
          </div>
          <div className="sm:hidden">
            <SignOutButton />
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-2" aria-label="Admin navigation">
          <Link
            href="/admin/themes"
            className={`${linkBase} ${activeTab === 'themes' ? activeClass : idleClass}`}
          >
            <Palette className="h-4 w-4" aria-hidden="true" />
            Themes
          </Link>
          <Link
            href="/admin/requests"
            className={`${linkBase} ${activeTab === 'requests' ? activeClass : idleClass}`}
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            Requests
          </Link>
          <Link
            href="/admin/users"
            className={`${linkBase} ${activeTab === 'users' ? activeClass : idleClass}`}
          >
            <Users className="h-4 w-4" aria-hidden="true" />
            Users
          </Link>
          <Link
            href="/admin/reports"
            className={`${linkBase} ${activeTab === 'reports' ? activeClass : idleClass}`}
          >
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            Reports
          </Link>
          <Link href="/dashboard" className={`${linkBase} ${idleClass}`}>
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>
          <div className="hidden sm:block">
            <SignOutButton />
          </div>
        </nav>
      </div>
      {userEmail ? (
        <div className="border-t border-[var(--border)]/60 bg-[var(--surface)]">
          <p className="mx-auto max-w-5xl px-4 py-1 text-xs text-[var(--muted)] sm:px-6">
            Signed in as {userEmail}
          </p>
        </div>
      ) : null}
    </header>
  );
}
