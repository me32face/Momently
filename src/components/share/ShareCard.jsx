'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Pencil,
  ShieldCheck,
} from 'lucide-react';
import { OCCASIONS } from '@/lib/constants';

const OCCASION_LABELS = new Map(OCCASIONS.map((o) => [o.id, o.label]));

export function ShareCard({ page, shareUrl, qrDataUrl }) {
  const [copied, setCopied] = useState(false);

  const occasionLabel = OCCASION_LABELS.get(page.occasion) || 'Celebration';
  const whatsappText = `I made a private ${occasionLabel.toLowerCase()} surprise for ${page.recipientName}. Open it here: ${shareUrl}\n(I'll send the secret passcode separately!)`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for older browsers
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    }
  }

  return (
    <div className="space-y-6">
      {/* Main link + actions */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted)]">
          {occasionLabel}
        </p>
        <h1 className="mt-1 font-display text-3xl font-semibold sm:text-4xl">
          Share with {page.recipientName}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          Only someone with the link and your secret passcode can open the message and photos.
        </p>

        {/* Link box */}
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Private share link"
            onFocus={(e) => e.currentTarget.select()}
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-contrast)] transition-opacity hover:opacity-90"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy link
              </>
            )}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Share on WhatsApp
          </a>

          <Link
            href={`/s/${encodeURIComponent(page.slug)}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
          >
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            Open surprise link
          </Link>

          <Link
            href={`/edit/${page.id}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            Edit page
          </Link>
        </div>
      </section>

      {/* QR code card */}
      <section className="flex flex-col items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center sm:flex-row sm:text-left">
        <div className="shrink-0 rounded-2xl border border-[var(--border)] bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt={`QR code for ${page.recipientName}'s surprise page`}
            width={180}
            height={180}
            className="h-[180px] w-[180px]"
          />
        </div>

        <div className="mt-4 sm:ml-6 sm:mt-0">
          <h2 className="font-display text-2xl font-semibold">Print or scan QR code</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
            Slip this QR code inside a birthday card, gift box, or photo frame. It’s generated
            privately right here—your link is never sent to another site.
          </p>
          <a
            href={qrDataUrl}
            download={`momently-${page.slug}.png`}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download QR code
          </a>
        </div>
      </section>

      {/* Privacy reminder */}
      <section className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/60 p-4 text-xs leading-relaxed text-[var(--muted)]">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <div>
          <p className="font-semibold text-[var(--text)]">Send the passcode separately</p>
          <p className="mt-0.5">
            Link previews show only {page.recipientName}’s name and theme artwork—never your
            message or photos. If you ever want to lock out old sessions, change the passcode on
            the Edit page.
          </p>
        </div>
      </section>
    </div>
  );
}
