import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export const metadata = {
  title: 'Privacy Policy — Momently',
  description: 'How Momently protects your surprise memory pages, photos, passcodes, and account.',
};

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-16">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] transition-colors hover:text-[var(--text)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Momently
        </Link>

        <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Last updated: December 2026 · Plain-language summary of how Momently works today.
        </p>

        <div className="mt-8 space-y-5 text-sm leading-relaxed text-[var(--text)]">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold">What we collect when you create a page</h2>
            <p className="mt-2 text-[var(--muted)]">
              Before you sign in, your draft text stays in your browser’s local storage and your
              selected photos stay on your device until you choose to publish. When you sign in
              with Google to publish, we store your email, display name, profile photo, and Google
              account ID along with the surprise pages you save.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold">Passcodes &amp; unlocking</h2>
            <p className="mt-2 text-[var(--muted)]">
              Every surprise page requires a passcode (minimum 6 characters). Passcodes are
              scrambled before saving—we never store them in plain text or in your browser.
              Repeated wrong guesses are paused automatically to protect the page. Changing your
              passcode immediately signs out older unlocked sessions.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold">Private photos &amp; countdowns</h2>
            <p className="mt-2 text-[var(--muted)]">
              Photos (up to 10 per page) are resized in your browser to under 2 MB each and saved
              in private storage—never as public links. If you turn on a countdown, Momently does
              not send your message or photos until the reveal time arrives. Photos are delivered
              through Momently only after unlocking and may be kept briefly in the viewer’s own
              browser cache (up to 5 minutes) to make slides smooth. If a passcode changes or a
              page is disabled, photo links change so old cached copies are not reused.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold">Link previews, search engines &amp; QR codes</h2>
            <p className="mt-2 text-[var(--muted)]">
              Shared link previews show only the recipient’s name, occasion, and theme artwork—
              never private photos, messages, or sender names. Surprise pages ask search engines
              not to index them and strip referrer details. QR codes are generated on our own
              server, so your private link is never sent to a third-party QR service.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold">Safety reports &amp; abuse protection</h2>
            <p className="mt-2 text-[var(--muted)]">
              To pause repeated wrong passcode guesses and limit spam reports, we store a
              scrambled identifier derived from the visitor’s IP address—never the raw IP address.
              When a page is reported, an administrator can review it and disable it immediately.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold">Deleting a page or your account</h2>
            <p className="mt-2 text-[var(--muted)]">
              Deleting a surprise page removes its record and permanently deletes its private
              photos. Deleting your account from the Dashboard permanently removes your profile,
              all of your surprise pages, and every stored photo.
            </p>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold">Cookies we use</h2>
            <p className="mt-2 text-[var(--muted)]">
              We use only essential cookies: one to keep creators signed in, and a temporary
              cookie after a recipient enters the right passcode for a surprise page. We do not
              use advertising or third-party tracking cookies.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
