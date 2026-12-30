import { requireAdminPage } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { ensureSeedThemes } from '@/lib/themes/seedDb';
import { Theme } from '@/models/Theme';
import { AdminNav } from '@/components/admin/AdminNav';
import { AdminAccessDenied } from '@/components/admin/AdminAccessDenied';
import { AdminThemesManager } from '@/components/admin/AdminThemesManager';

export const metadata = {
  title: 'Admin Themes — Momently',
  robots: { index: false, follow: false },
};

export default async function AdminThemesPage() {
  const { allowed, user } = await requireAdminPage('/admin/themes');
  if (!allowed) {
    return <AdminAccessDenied email={user.email} />;
  }

  await connectDB();
  await ensureSeedThemes();

  const docs = await Theme.find({}).sort({ status: 1, updatedAt: -1 }).lean();
  const initialThemes = docs.map((doc) => ({
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    description: doc.description || '',
    templateId: doc.templateId,
    occasions: doc.occasions || [],
    recipientTypes: doc.recipientTypes || ['partner'],
    status: doc.status,
    source: doc.source,
    palette: doc.palette,
    fonts: doc.fonts,
    background: doc.background,
    motion: doc.motion,
    decorations: doc.decorations,
    experience: doc.experience || null,
    licenseNotes: doc.licenseNotes,
    reviewedBy: doc.reviewedBy || null,
    reviewedAt: doc.reviewedAt ? doc.reviewedAt.toISOString() : null,
  }));

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <AdminNav activeTab="themes" userEmail={user.email} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Theme review
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Preview every theme before making it available. Only approved themes appear in the
            creator editor.
          </p>
        </div>

        <AdminThemesManager initialThemes={initialThemes} />
      </main>
    </div>
  );
}
