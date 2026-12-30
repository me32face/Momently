import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireApiAdmin } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { Report } from '@/models/Report';

const reportUpdateSchema = z.object({
  status: z.enum(['open', 'reviewed', 'dismissed']),
});

export async function PATCH(request, { params }) {
  const { user, errorResponse } = await requireApiAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid report ID.' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = reportUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid status. Expected open, reviewed, or dismissed.' },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const updated = await Report.findByIdAndUpdate(
      id,
      {
        $set: {
          status: parsed.data.status,
          reviewedBy: user.email,
          reviewedAt: new Date(),
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
    }

    return NextResponse.json({
      report: {
        id: updated._id.toString(),
        status: updated.status,
        reviewedBy: updated.reviewedBy,
        reviewedAt: updated.reviewedAt,
      },
    });
  } catch (error) {
    console.error('PATCH /api/admin/reports/[id] error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to update report.' }, { status: 500 });
  }
}
