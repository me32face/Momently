import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft, Lock } from 'lucide-react';
import { auth, signIn } from '@/auth';
import { sanitizeCallbackUrl } from '@/lib/auth/email';
import { SubmitButton } from '@/components/ui/SubmitButton';

export const metadata = {
  title: 'Sign in — Momently',
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(params?.callbackUrl, '/dashboard');
  const authError = params?.error ? String(params.error) : '';

  const session = await auth();
  if (session?.user?.id) {
    redirect(callbackUrl);
  }

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-12">
        <Link
          href="/"
          className="mb-6 inline-flex w-fit items-center gap-1.5 text-sm text-[var(--muted)] transition-colors hover:text-[var(--text)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Momently
        </Link>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-[var(--accent)]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>

          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight">
            Sign in to Momently
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Continue with Google to publish, edit, and manage your private surprise pages.
          </p>

          {authError ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
            >
              Sign-in could not be completed. Please try again.
            </div>
          ) : null}

          <form
            className="mt-6"
            action={async () => {
              'use server';
              await signIn('google', { redirectTo: callbackUrl });
            }}
          >
            <SubmitButton
              pendingText="Connecting to Google…"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
            >
              Continue with Google
            </SubmitButton>
          </form>

          <p className="mt-5 text-center text-xs leading-relaxed text-[var(--muted)]">
            We only use your Google email, name, and avatar to identify your account. Read our{' '}
            <Link href="/privacy" className="underline hover:text-[var(--text)]">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
