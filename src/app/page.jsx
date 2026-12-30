import Link from 'next/link';
import { ArrowRight, EyeOff, Lock, ShieldCheck, Trash2 } from 'lucide-react';
import { auth } from '@/auth';
import { LIVE_DESIGNS } from '@/lib/designs/catalog';
import { getActiveSeasonalBanner } from '@/lib/designs/seasons';
import { HeroBlushLoop } from '@/components/home/HeroBlushLoop';
import { ContinueDraftLink } from '@/components/home/ContinueDraftLink';
import { HomeDesignsGrid } from '@/components/home/HomeDesignsGrid';

export const dynamic = 'force-dynamic';

const STEPS = [
  {
    number: '01',
    title: 'Choose',
    description: 'Pick a design made for your person and occasion.',
  },
  {
    number: '02',
    title: 'Add memories',
    description: 'Write your note, add photos, and preview it live.',
  },
  {
    number: '03',
    title: 'Share',
    description: 'Lock it with a passcode and send one link or QR code.',
  },
];

const PRIVACY_POINTS = [
  { icon: Lock, label: 'Passcode-locked links' },
  { icon: ShieldCheck, label: 'Private photo streaming' },
  { icon: EyeOff, label: 'Hidden from search engines' },
  { icon: Trash2, label: 'Delete anytime' },
];

export default async function HomePage() {
  const session = await auth();
  const isSignedIn = Boolean(session?.user?.email);
  const seasonalBanner = getActiveSeasonalBanner(LIVE_DESIGNS);

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      {/* Header — session checked on the server, Privacy moved to footer */}
      <header className="sticky top-0 z-20 border-b border-[var(--border)]/80 bg-[var(--bg)]/92 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3.5 py-3 sm:px-6">
          <Link
            href="/"
            className="shrink-0 font-display text-2xl font-semibold tracking-tight text-[var(--text)]"
          >
            Momently
          </Link>
          <nav className="flex items-center gap-2 text-xs sm:gap-3 sm:text-sm" aria-label="Primary navigation">
            <Link
              href="/designs"
              className="whitespace-nowrap rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)] sm:px-3.5"
            >
              Designs
            </Link>
            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="whitespace-nowrap rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
              >
                My pages
              </Link>
            ) : (
              <Link
                href="/login"
                className="whitespace-nowrap rounded-full bg-[var(--accent)] px-3.5 py-1.5 font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
              >
                Sign in
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16 pt-8 sm:px-6 sm:pb-20 sm:pt-14">
        {/* Hero */}
        <section className="grid items-center gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          <div className="text-center lg:text-left">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11px] font-medium tracking-wide text-[var(--muted)] sm:text-xs">
              <Lock className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              Private surprise memory pages
            </p>

            <h1 className="mt-4 font-display text-[2.35rem] font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              A surprise they&apos;ll want to replay.
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[var(--muted)] sm:text-base lg:mx-0">
              Add your favourite photos and a personal note, lock it with a passcode, and send one
              private link.
            </p>

            <div className="mt-6 flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center lg:justify-start">
              <Link
                href="/create"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
              >
                Create a surprise
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/designs"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-elevated)]"
              >
                See designs
              </Link>
            </div>

            {/* Shown only for returning visitors with an unfinished local draft */}
            <ContinueDraftLink />
          </div>

          <div className="flex justify-center">
            <HeroBlushLoop />
          </div>
        </section>

        {/* Seasonal banner (driven by date windows & live designs) */}
        <section className="mt-14 sm:mt-18" aria-label="Seasonal occasion">
          <div
            className="flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7"
            style={{
              backgroundColor: seasonalBanner.tintBg,
              borderColor: seasonalBanner.tintBorder,
            }}
          >
            <div className="max-w-xl">
              <p
                className="text-[11px] font-semibold uppercase tracking-[0.16em]"
                style={{ color: seasonalBanner.tintAccent }}
              >
                {seasonalBanner.eyebrow}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold leading-tight text-[var(--text)] sm:text-3xl">
                {seasonalBanner.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                {seasonalBanner.description}
              </p>
            </div>

            <Link
              href={`/create?occasion=${encodeURIComponent(seasonalBanner.occasionId)}`}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
              style={{ backgroundColor: seasonalBanner.tintAccent }}
            >
              {seasonalBanner.ctaLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* Live design cards from catalog */}
        <section id="designs" className="mt-14 scroll-mt-24 sm:mt-18" aria-labelledby="designs-heading">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="designs-heading"
                className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
              >
                Choose a design
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Preview any design with sample data before making it yours.
              </p>
            </div>

            <Link
              href="/designs"
              className="inline-flex items-center gap-1 self-start text-sm font-medium text-[var(--accent)] hover:underline sm:self-auto"
            >
              See designs
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <HomeDesignsGrid designs={LIVE_DESIGNS} />
        </section>

        {/* Three steps */}
        <section className="mt-14 sm:mt-18" aria-labelledby="how-it-works-heading">
          <h2
            id="how-it-works-heading"
            className="text-center font-display text-3xl font-semibold tracking-tight sm:text-4xl"
          >
            How it works
          </h2>

          <ol className="mt-7 grid gap-4 sm:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <span className="font-display text-2xl font-semibold text-[var(--accent)]">
                  {step.number}
                </span>
                <h3 className="mt-2 text-base font-semibold text-[var(--text)]">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>

          {/* Short privacy points */}
          <ul
            aria-label="Privacy highlights"
            className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/70 px-4 py-3.5 text-xs font-medium text-[var(--muted)]"
          >
            {PRIVACY_POINTS.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[var(--muted)] sm:flex-row sm:px-6">
          <p>Momently · Private surprise memory pages</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/designs" className="hover:text-[var(--text)]">
              Designs
            </Link>
            <Link href="/privacy" className="hover:text-[var(--text)]">
              Privacy
            </Link>
            {isSignedIn ? (
              <Link href="/dashboard" className="hover:text-[var(--text)]">
                My pages
              </Link>
            ) : (
              <Link href="/login" className="hover:text-[var(--text)]">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}