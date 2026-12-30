import { NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { Report } from '@/models/Report';
import { Page } from '@/models/Page';

export async function GET(request) {
  const { errorResponse } = await requireApiAdmin();
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const statusFilter = searchParams.get('status');
  const query =
    statusFilter && ['open', 'reviewed', 'dismissed'].includes(statusFilter)
      ? { status: statusFilter }
      : {};

  try {
    await connectDB();
    const reports = await Report.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const pageIds = [...new Set(reports.map((r) => r.pageId?.toString()).filter(Boolean))];
    const pages = await Page.find({ _id: { $in: pageIds } })
      .select('_id slug recipientName occasion isDisabled disabledReason reportCount status')
      .lean();

    const pageMap = new Map(pages.map((p) => [p._id.toString(), p]));

    return NextResponse.json({
      reports: reports.map((report) => {
        const page = pageMap.get(report.pageId?.toString());
        return {
          id: report._id.toString(),
          pageId: report.pageId?.toString() || null,
          slug: report.slug,
          reason: report.reason,
          details: report.details || '',
          status: report.status,
          reviewedBy: report.reviewedBy || null,
          reviewedAt: report.reviewedAt || null,
          createdAt: report.createdAt,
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
      }),
    });
  } catch (error) {
    console.error('GET /api/admin/reports error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to load reports.' }, { status: 500 });
  }
}
