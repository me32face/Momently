import mongoose from 'mongoose';
import { notFound } from 'next/navigation';
import { requirePageUser } from '@/lib/auth/guards';
import { connectDB } from '@/lib/db';
import { ensureSeedThemes } from '@/lib/themes/seedDb';
import { serializeOwnerPage } from '@/lib/validation/page';
import { Page } from '@/models/Page';
import { Photo } from '@/models/Photo';
import { PhotoLimitRequest } from '@/models/PhotoLimitRequest';
import { Theme } from '@/models/Theme';
import { EditPageClient } from '@/components/editor/EditPageClient';

export const metadata = {
  title: 'Edit surprise page — Momently',
  robots: { index: false, follow: false },
};

export default async function EditPage({ params }) {
  const { id } = await params;
  const user = await requirePageUser(`/edit/${id}`);

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectDB();
  await ensureSeedThemes();

  const page = await Page.findById(id).lean();
  if (!page || page.ownerId.toString() !== user.id) {
    notFound();
  }

  const [photoDocs, themeDocs, latestLimitDoc] = await Promise.all([
    Photo.find({ pageId: page._id }).sort({ order: 1, createdAt: 1 }).lean(),
    Theme.find({ status: 'approved' })
      .select(
        'slug name description templateId occasions recipientTypes palette fonts background motion decorations experience'
      )
      .sort({ name: 1 })
      .lean(),
    PhotoLimitRequest.findOne({ pageId: page._id }).sort({ createdAt: -1 }).lean(),
  ]);

  const accessVersion = Number(page.accessVersion) || 1;
  const initialPhotos = photoDocs.map((photo) => ({
    id: photo._id.toString(),
    width: photo.width,
    height: photo.height,
    bytes: photo.bytes,
    format: photo.format,
    caption: photo.caption || '',
    milestoneDate: photo.milestoneDate || '',
    order: photo.order,
    selectedForHeart: Boolean(photo.selectedForHeart),
    photoRole: photo.photoRole || 'standard',
    previewUrl: `/api/pages/${page._id.toString()}/photos/${photo._id.toString()}?v=${accessVersion}`,
  }));

  const approvedThemes = themeDocs.map((doc) => ({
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

  const latestLimitRequest = latestLimitDoc
    ? {
        id: latestLimitDoc._id.toString(),
        currentLimit: latestLimitDoc.currentLimit,
        requestedLimit: latestLimitDoc.requestedLimit,
        reason: latestLimitDoc.reason,
        status: latestLimitDoc.status,
        adminNote: latestLimitDoc.adminNote || '',
        reviewedAt: latestLimitDoc.reviewedAt
          ? new Date(latestLimitDoc.reviewedAt).toISOString()
          : null,
      }
    : null;

  return (
    <EditPageClient
      initialPage={serializeOwnerPage(page, initialPhotos.length)}
      initialPhotos={initialPhotos}
      approvedThemes={approvedThemes}
      initialLimitRequest={latestLimitRequest}
    />
  );
}
