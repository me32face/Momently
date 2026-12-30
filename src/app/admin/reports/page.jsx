import { requireAdminPage } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { Report } from '@/models/Report';
import { Page } from '@/models/Page';
import { AdminNav } from '@/components/admin/AdminNav';
import { AdminAccessDenied } from '@/components/admin/AdminAccessDenied';
import { AdminReportsManager } from '@/components/admin/ReportsManager';

export const metadata = {
  title: 'Admin Reports — Momently',
  robots: { index: false, follow: false },
};

export default async function AdminReportsPage() {
  const { allowed, user } = await requireAdminPage('/admin/reports');
  if (!allowed) {
    return <AdminAccessDenied email={user.email} />;
  }

  await connectDB();
  const reports = await Report.find({}).sort({ createdAt: -1 }).limit(100).lean();

  const pageIds = [...new Set(reports.map((r) => r.pageId?.toString()).filter(Boolean))];
  const pages = await Page.find({ _id: { $in: pageIds } })
    .select('_id slug recipientName occasion isDisabled disabledReason reportCount status')
    .lean();
  const pageMap = new Map(pages.map((p) => [p._id.toString(), p]));

  const initialReports = reports.map((report) => {
    const page = pageMap.get(report.pageId?.toString());
    return {
      id: report._id.toString(),
      pageId: report.pageId?.toString() || null,
      slug: report.slug,
      reason: report.reason,
      details: report.details || '',
      status: report.status,
      reviewedBy: report.reviewedBy || null,
      reviewedAt: report.reviewedAt ? report.reviewedAt.toISOString() : null,
      createdAt: report.createdAt ? report.createdAt.toISOString() : null,
      page: page
        ? {
            id: page._id.toString(),
            slug: page.slug,
            recipientName: page.recipientName,
            occasion: page.occasion,
            isDisabled: Boolean(page.isDisabled),
            disabledReason: page.disabledReason || '',
            reportCount: page.reportCount || 0,
            status: page.status,
          }
        : null,
    };
  });

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <AdminNav activeTab="reports" userEmail={user.email} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Safety reports
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Review reports sent from surprise pages and disable a page immediately when needed.
          </p>
        </div>

        <AdminReportsManager initialReports={initialReports} />
      </main>
    </div>
  );
}
