import { NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDB } from '@/lib/db';
import { REPORT_REASONS } from '@/lib/constants';
import { getClientIpFromRequest, hashClientIp } from '@/lib/security/rateLimit';
import { Page } from '@/models/Page';
import { Report } from '@/models/Report';

const REPORT_REASON_IDS = REPORT_REASONS.map((r) => r.id);

const reportSchema = z.object({
  reason: z.enum(REPORT_REASON_IDS),
  details: z.string().trim().max(800).optional(),
});

export async function POST(request, { params }) {
  const { slug } = await params;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please choose a reason for reporting.' }, { status: 400 });
  }

  try {
    await connectDB();
    const page = await Page.findOne({ slug }).select('_id slug').lean();
    if (!page) {
      return NextResponse.json({ error: 'Page not found.' }, { status: 404 });
    }

    const ipHash = hashClientIp(getClientIpFromRequest(request));
    const windowStart = new Date(Date.now() - 15 * 60 * 1000);
    const recentCount = await Report.countDocuments({
      pageId: page._id,
      reporterIpHash: ipHash,
      createdAt: { $gte: windowStart },
    });

    if (recentCount >= 5) {
      return NextResponse.json(
        { error: 'We already received your recent report. Thank you.' },
        { status: 429 }
      );
    }

    await Report.create({
      pageId: page._id,
      slug: page.slug,
      reason: parsed.data.reason,
      details: parsed.data.details || '',
      reporterIpHash: ipHash,
      status: 'open',
    });

    await Page.updateOne({ _id: page._id }, { $inc: { reportCount: 1 } });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error('POST /api/surprise/[slug]/report error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Could not submit report.' }, { status: 500 });
  }
}
