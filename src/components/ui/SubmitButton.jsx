'use client';

import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';

/**
 * Reusable submit button for Server Action forms (e.g. Google sign-in, Sign out).
 * Automatically shows a spinner and disables double-clicks while pending.
 */
export function SubmitButton({
  children,
  pendingText = 'Please wait…',
  className = '',
  icon = null,
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`disabled:opacity-70 ${className}`}
    >
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>{pendingText}</span>
        </>
      ) : (
        <>
          {icon}
          {children}
        </>
      )}
    </button>
  );
}
