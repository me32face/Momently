import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireApiAdmin } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { Theme } from '@/models/Theme';

const statusUpdateSchema = z.object({
  status: z.enum(['draft', 'approved', 'rejected']),
});

export async function PATCH(request, { params }) {
  const { user, errorResponse } = await requireApiAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid theme ID.' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = statusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid status. Expected draft, approved, or rejected.' },
      { status: 400 }
    );
  }

  try {
    await connectDB();
    const updated = await Theme.findByIdAndUpdate(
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
      return NextResponse.json({ error: 'Theme not found.' }, { status: 404 });
    }

    return NextResponse.json({
      theme: {
        ...updated,
        id: updated._id.toString(),
        _id: undefined,
      },
    });
  } catch (error) {
    console.error('PATCH /api/admin/themes/[id] error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to update theme status.' }, { status: 500 });
  }
}
