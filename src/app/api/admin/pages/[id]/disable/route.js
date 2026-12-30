import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { requireApiAdmin } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { Page } from '@/models/Page';

const disableSchema = z.object({
  isDisabled: z.boolean(),
  reason: z.string().trim().max(300).optional(),
});

export async function PATCH(request, { params }) {
  const { user, errorResponse } = await requireApiAdmin();
  if (errorResponse) return errorResponse;

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid page ID.' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = disableSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 });
  }

  try {
    await connectDB();
    const update = parsed.data.isDisabled
      ? {
          isDisabled: true,
          disabledReason: parsed.data.reason || 'Disabled by administrator after review.',
          disabledAt: new Date(),
          disabledBy: user.email,
        }
      : {
          isDisabled: false,
          disabledReason: '',
          disabledAt: null,
          disabledBy: null,
        };

    const page = await Page.findByIdAndUpdate(
      id,
      {
        $set: update,
        // Immediately revoke all existing unlock cookies and change photo URLs.
        $inc: { accessVersion: 1 },
      },
      { new: true }
    )
      .select('_id slug isDisabled disabledReason disabledAt accessVersion')
      .lean();

    if (!page) {
      return NextResponse.json({ error: 'Page not found.' }, { status: 404 });
    }

    return NextResponse.json({
      page: {
        id: page._id.toString(),
        slug: page.slug,
        isDisabled: Boolean(page.isDisabled),
        disabledReason: page.disabledReason || '',
        disabledAt: page.disabledAt || null,
      },
    });
  } catch (error) {
    console.error('PATCH /api/admin/pages/[id]/disable error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to update page status.' }, { status: 500 });
  }
}
