import Link from 'next/link';
import { ImagePlus, Palette, ShieldAlert, Users } from 'lucide-react';
import { requirePageUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import {
  getEffectivePageLimit,
  getEffectiveUserPhotoLimit,
} from '@/lib/storage/syncCounters';
import { serializeOwnerPage } from '@/lib/validation/page';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { User } from '@/models/User';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { DashboardPagesList } from '@/components/dashboard/DashboardPagesList';
import { AccountDeleteSection } from '@/components/dashboard/AccountDeleteSection';

export const metadata = {
  title: 'Dashboard — Momently',
  robots: { index: false, follow: false },
};

export default async function DashboardPage({ searchParams }) {
  const user = await requirePageUser('/dashboard');
  const params = await searchParams;
  const createdSlug = typeof params?.created === 'string' ? params.created : '';

  await connectDB();
  const [docs, dbUser] = await Promise.all([
    Page.find({ ownerId: user.id }).sort({ updatedAt: -1 }).lean(),
    User.findById(user.id).select('pageLimit totalPhotoLimit').lean(),
  ]);
  const pageIds = docs.map((p) => p._id);
  const counts =
    pageIds.length > 0
      ? await Photo.aggregate([
          { $match: { pageId: { $in: pageIds } } },
          { $group: { _id: '$pageId', count: { $sum: 1 } } },
        ])
      : [];
  const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
  const totalPhotosUsed = counts.reduce((sum, row) => sum + (row.count || 0), 0);
  const quota = {
    pageCount: docs.length,
    pageLimit: getEffectivePageLimit(dbUser),
    photoCount: totalPhotosUsed,
    totalPhotoLimit: getEffectiveUserPhotoLimit(dbUser),
  };
  const initialPages = docs.map((page) =>
    serializeOwnerPage(page, countMap.get(page._id.toString()) || 0)
  );

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
            Momently
          </Link>
          <div className="flex items-center gap-2">
            {user.isAdmin ? (
              <Link
                href="/admin/themes"
                className="rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] px-3.5 py-1.5 text-sm font-medium text-[var(--text)] transition-colors hover:opacity-90"
              >
                Admin
              </Link>
            ) : null}
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted)]">
            Your workspace
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight">
            Welcome{user.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          <p className="text-sm text-[var(--muted)]">{user.email}</p>
        </div>

        {user.isAdmin ? (
          <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Admin shortcuts">
            <Link
              href="/admin/users"
              className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:bg-[var(--surface-elevated)]"
            >
              <Users className="mt-0.5 h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h2 className="font-semibold">Users &amp; Storage</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                  View usage &amp; adjust limits.
                </p>
              </div>
            </Link>
            <Link
              href="/admin/themes"
              className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:bg-[var(--surface-elevated)]"
            >
              <Palette className="mt-0.5 h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h2 className="font-semibold">Admin: Themes</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                  Preview and approve themes.
                </p>
              </div>
            </Link>
            <Link
              href="/admin/requests"
              className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:bg-[var(--surface-elevated)]"
            >
              <ImagePlus className="mt-0.5 h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h2 className="font-semibold">Admin: Photo Requests</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                  Approve or reject extra photo limits.
                </p>
              </div>
            </Link>
            <Link
              href="/admin/reports"
              className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:bg-[var(--surface-elevated)]"
            >
              <ShieldAlert className="mt-0.5 h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h2 className="font-semibold">Admin: Safety Reports</h2>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                  Review reports &amp; disable pages.
                </p>
              </div>
            </Link>
          </section>
        ) : null}

        <DashboardPagesList
          initialPages={initialPages}
          createdSlug={createdSlug}
          quota={quota}
        />
        <AccountDeleteSection />
      </main>
    </div>
  );
}
