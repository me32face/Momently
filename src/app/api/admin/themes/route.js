import { NextResponse } from 'next/server';
import { requireApiAdmin } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { ensureSeedThemes } from '@/lib/themes/seedDb';
import { Theme } from '@/models/Theme';

export async function GET() {
  const { errorResponse } = await requireApiAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    await ensureSeedThemes();

    const themes = await Theme.find({})
      .sort({ status: 1, updatedAt: -1 })
      .lean();

    return NextResponse.json({
      themes: themes.map((theme) => ({
        ...theme,
        id: theme._id.toString(),
        _id: undefined,
      })),
    });
  } catch (error) {
    console.error('GET /api/admin/themes error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to load admin themes.' }, { status: 500 });
  }
}
