import mongoose from 'mongoose';
import { REPORT_REASONS } from '@/lib/constants';

const REPORT_REASON_IDS = REPORT_REASONS.map((r) => r.id);

const ReportSchema = new mongoose.Schema(
  {
    pageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Page',
      required: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    reason: {
      type: String,
      enum: REPORT_REASON_IDS,
      required: true,
    },
    details: {
      type: String,
      trim: true,
      maxlength: 800,
      default: '',
    },
    reporterIpHash: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['open', 'reviewed', 'dismissed'],
      default: 'open',
      index: true,
    },
    reviewedBy: {
      type: String,
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

ReportSchema.index({ status: 1, createdAt: -1 });

export const Report = mongoose.models.Report || mongoose.model('Report', ReportSchema);
