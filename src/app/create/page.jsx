import { getSessionUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { ensureSeedThemes } from '@/lib/themes/seedDb';
import { Theme } from '@/models/Theme';
import { EditorClient } from '@/components/editor/EditorClient';

export const metadata = {
  title: 'Create a surprise page — Momently',
  robots: { index: false, follow: false },
};

export default async function CreatePage({ searchParams }) {
  const params = await searchParams;
  const user = await getSessionUser();

  await connectDB();
  await ensureSeedThemes();

  const docs = await Theme.find({ status: 'approved' })
    .select(
      'slug name description templateId occasions recipientTypes palette fonts background motion decorations experience'
    )
    .sort({ name: 1 })
    .lean();

  const approvedThemes = docs.map((doc) => ({
    id: doc._id.toString(),
    slug: doc.slug,
    name: doc.name,
    description: doc.description || '',
    templateId: doc.templateId,
    occasions: doc.occasions || [],
    recipientTypes: doc.recipientTypes || ['partner'],
    palette: doc.palette,
    fonts: doc.fonts,
    background: doc.background,
    motion: doc.motion,
    decorations: doc.decorations,
    experience: doc.experience || null,
  }));

  return (
    <EditorClient
      approvedThemes={approvedThemes}
      isAuthenticated={Boolean(user)}
      initialDesign={typeof params?.design === 'string' ? params.design : ''}
      initialTemplate={typeof params?.template === 'string' ? params.template : ''}
      initialOccasion={typeof params?.occasion === 'string' ? params.occasion : ''}
      resumedFromLogin={params?.resume === '1'}
    />
  );
}
