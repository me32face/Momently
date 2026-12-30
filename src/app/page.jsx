import Link from 'next/link';
import { ArrowRight, Lock, Smartphone, Sparkles } from 'lucide-react';
import { OCCASIONS, TEMPLATES } from '@/lib/constants';
import { SEED_THEMES } from '@/lib/themes/seeds';

export default function HomePage() {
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
              className="rounded-full px-3 py-1.5 text-[var(--muted)] transition-colors hover:text-[var(--text)]"
            >
              Privacy
            </Link>
            <Link
              href="#templates"
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)]"
            >
              Templates
            </Link>
            <Link
              href="/login"
              className="rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
        {/* Hero */}
        <section className="mx-auto max-w-2xl text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1 text-xs font-medium tracking-wide text-[var(--muted)]">
            <Lock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            Private by default · Passcode-protected links
          </p>
          <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
            Turn a quiet memory into an unforgettable reveal.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Craft a personal surprise page for birthdays, anniversaries, proposals, and festive
            moments. Preview it live on a phone frame and share with a single link and QR code.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/create"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90 sm:w-auto"
            >
              Create a surprise page
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="#templates"
              className="inline-flex w-full items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)] sm:w-auto"
            >
              Pick a template
            </Link>
          </div>
        </section>

        {/* Occasions */}
        <section className="mt-14 sm:mt-16" aria-labelledby="occasions-heading">
          <h2 id="occasions-heading" className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            Made for every milestone
          </h2>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {OCCASIONS.map((occasion) => (
              <span
                key={occasion.id}
                className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm text-[var(--text)]"
              >
                {occasion.label}
              </span>
            ))}
          </div>
        </section>

        {/* Templates */}
        <section id="templates" className="mt-16 scroll-mt-24 sm:mt-20" aria-labelledby="templates-heading">
          <div className="mb-8">
            <h2 id="templates-heading" className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Pick a template
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Choose the story layout that fits the moment, then make it yours with colour, words, and photos.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATES.map((template) => {
              const seedTheme = SEED_THEMES.find((t) => t.templateId === template.id);
              return (
                <article
                  key={template.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-colors"
                >
                  <div>
                    <div
                      className="relative flex h-36 flex-col justify-between overflow-hidden rounded-xl border p-4"
                      style={{
                        backgroundColor: seedTheme ? seedTheme.palette.bg : template.bgPreview,
                        borderColor: seedTheme ? seedTheme.palette.border : 'rgba(0,0,0,0.08)',
                        color: seedTheme ? seedTheme.palette.text : '#221b16',
                      }}
                    >
                      <span
                        className="inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                        style={{
                          backgroundColor: seedTheme
                            ? seedTheme.palette.accentSoft
                            : 'rgba(0,0,0,0.06)',
                          color: seedTheme ? seedTheme.palette.text : '#221b16',
                        }}
                      >
                        {template.built ? 'Launching first' : 'Planned'}
                      </span>
                      <div>
                        <p className="font-display text-2xl font-semibold leading-none">
                          {template.name}
                        </p>
                        {seedTheme ? (
                          <p
                            className="mt-1 text-xs"
                            style={{ color: seedTheme.palette.muted }}
                          >
                            Theme: {seedTheme.name}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-[var(--text)]">
                      {template.tagline}
                    </p>
                    <p className="mt-1 text-xs text-[var(--muted)]">{template.bestFor}</p>
                    {template.built ? (
                      <Link
                        href={`/create?template=${template.id}`}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                      >
                        Try this template
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Principles */}
        <section className="mt-16 grid gap-4 border-t border-[var(--border)] pt-12 sm:grid-cols-3" aria-label="Core principles">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <Lock className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="mt-3 font-semibold">Protected photo streaming</h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
              Photos are stored privately and streamed only after passcode verification and reveal time.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <Smartphone className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="mt-3 font-semibold">Mobile first (360px+)</h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
              Fast-loading photos, readable contrast, keyboard navigation, and no scroll hijacking.
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <Sparkles className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <h3 className="mt-3 font-semibold">Calm, respectful motion</h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
              Respects reduced-motion preferences with zero autoplay sound before a recipient taps.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[var(--muted)] sm:flex-row sm:px-6">
          <p>Momently · Private surprise memory pages</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[var(--text)]">
              Privacy Policy
            </Link>
            <span>No search indexing for surprise pages</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
