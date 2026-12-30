import Link from 'next/link';
import { headers } from 'next/headers';
import mongoose from 'mongoose';
import { notFound } from 'next/navigation';
import QRCode from 'qrcode';
import { ArrowLeft } from 'lucide-react';
import { requirePageUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { serializeOwnerPage } from '@/lib/validation/page';
import { Page } from '@/models/Page';
import { ShareCard } from '@/components/share/ShareCard';

export const metadata = {
  title: 'Share your page — Momently',
  robots: { index: false, follow: false },
};

export default async function SharePage({ params }) {
  const { id } = await params;
  const user = await requirePageUser(`/share/${id}`);

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectDB();
  const page = await Page.findById(id).lean();
  if (!page || page.ownerId.toString() !== user.id) {
    notFound();
  }

  const hdrs = await headers();
  const host = hdrs.get('x-forwarded-host') || hdrs.get('host') || 'localhost:3000';
  const proto = hdrs.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https');
  const shareUrl = `${proto}://${host}/s/${page.slug}`;

  // Generate QR code locally on the server so the private link is never sent to a 3rd party.
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    width: 360,
    margin: 2,
    color: {
      dark: '#221b16',
      light: '#ffffff',
    },
  });

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--text)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>
          <span className="font-display text-xl font-semibold">Share</span>
          <span className="w-16" aria-hidden="true" />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <ShareCard
          page={serializeOwnerPage(page, 0)}
          shareUrl={shareUrl}
          qrDataUrl={qrDataUrl}
        />
      </main>
    </div>
  );
}
