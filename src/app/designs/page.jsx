import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { LIVE_DESIGNS } from '@/lib/designs/catalog';
import { DesignsGallery } from '@/components/designs/DesignsGallery';

export const metadata = {
  title: 'Designs — Momently',
  description:
    'Browse ready-to-use Momently surprise page designs. Filter by occasion and recipient, preview with sample data, and start creating.',
};

export default function DesignsPage() {
  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)]/80 bg-[var(--bg)]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="font-display text-2xl font-semibold tracking-tight text-[var(--text)]"
          >
            Momently
          </Link>
          <nav className="flex items-center gap-3 text-sm" aria-label="Primary navigation">
            <Link
              href="/privacy"
              className="hidden rounded-full px-3 py-1.5 text-[var(--muted)] transition-colors hover:text-[var(--text)] sm:inline-block"
            >
              Privacy
            </Link>
            <Link
              href="/designs"
              aria-current="page"
              className="rounded-full border border-[var(--accent)]/40 bg-[var(--surface)] px-3.5 py-1.5 font-medium text-[var(--text)]"
            >
              Designs
            </Link>
            <Link
              href="/create"
              className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
            >
              Create
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        <div className="mb-8 max-w-2xl">
          <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Designs
          </h1>
          <p className="mt-3 text-base leading-relaxed text-[var(--muted)]">
            Every finished surprise page design ready to use today. Preview any design with sample
            data, then pick &ldquo;Use this&rdquo; to open the editor with it already selected.
          </p>
        </div>

        <DesignsGallery designs={LIVE_DESIGNS} />
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[var(--muted)] sm:flex-row sm:px-6">
          <p>Momently · Private surprise memory pages</p>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-[var(--text)]">
              Home
            </Link>
            <Link href="/privacy" className="hover:text-[var(--text)]">
              Privacy Policy
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}