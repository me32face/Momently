'use client';

import { useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import { signOut } from 'next-auth/react';

export function AccountDeleteSection() {
  const [expanded, setExpanded] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  async function handleDeleteAccount(event) {
    event.preventDefault();
    if (confirmText.trim() !== 'DELETE') {
      setError('Please type DELETE to confirm.');
      return;
    }

    setDeleting(true);
    setError('');
    try {
      const response = await fetch('/api/account', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: 'DELETE' }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || 'Could not delete your account.');
        return;
      }

      await signOut({ callbackUrl: '/' });
    } catch {
      setError('Could not delete your account right now.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className="mt-12 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text)]">Account &amp; data</h2>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            You can permanently delete your account, all surprise pages, and every stored photo.
          </p>
        </div>

        {!expanded ? (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-rose-200 px-4 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Delete account
          </button>
        ) : null}
      </div>

      {expanded ? (
        <form
          onSubmit={handleDeleteAccount}
          className="mt-4 space-y-3 rounded-xl border border-rose-200 bg-rose-50/60 p-4"
        >
          <p className="text-xs leading-relaxed text-rose-900">
            This permanently deletes your Momently profile, all of your surprise pages, and all
            private photos. It cannot be undone. Type <strong>DELETE</strong> to confirm.
          </p>

          {error ? (
            <p role="alert" className="text-xs font-medium text-rose-800">
              {error}
            </p>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE"
              aria-label="Type DELETE to confirm account deletion"
              className="rounded-xl border border-rose-300 bg-white px-3.5 py-2 text-sm text-[var(--text)] sm:max-w-[200px]"
            />
            <button
              type="submit"
              disabled={deleting || confirmText.trim() !== 'DELETE'}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-rose-700 px-5 py-2 text-xs font-medium text-white disabled:opacity-45"
            >
              {deleting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  Deleting…
                </>
              ) : (
                'Permanently delete account'
              )}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                setExpanded(false);
                setConfirmText('');
                setError('');
              }}
              className="rounded-full border border-[var(--border)] bg-white px-4 py-2 text-xs font-medium text-[var(--text)]"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </section>
  );
}
