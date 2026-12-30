import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { ensureSeedThemes } from '@/lib/themes/seedDb';
import { Theme } from '@/models/Theme';

/**
 * Public endpoint returning ONLY approved themes.
 * Optional query filters: ?templateId=midnight_envelope&occasion=birthday
 */
export async function GET(request) {
  try {
    await connectDB();
    await ensureSeedThemes();

    const { searchParams } = new URL(request.url);
    const templateId = searchParams.get('templateId');
    const occasion = searchParams.get('occasion');
    const recipientType = searchParams.get('recipientType');

    const query = { status: 'approved' };
    if (templateId) {
      query.templateId = templateId;
    }
    if (occasion) {
      query.occasions = occasion;
    }
    if (recipientType) {
      query.recipientTypes = recipientType;
    }

    const themes = await Theme.find(query)
      .select(
        'slug name description templateId occasions recipientTypes palette fonts background motion decorations experience'
      )
      .sort({ name: 1 })
      .lean();

    return NextResponse.json({
      themes: themes.map((theme) => ({
        ...theme,
        id: theme._id.toString(),
        _id: undefined,
      })),
    });
  } catch (error) {
    console.error('GET /api/themes error:', error?.message || 'Unknown error');
    return NextResponse.json({ error: 'Failed to load themes.' }, { status: 500 });
  }
}
