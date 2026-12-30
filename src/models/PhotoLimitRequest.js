import mongoose from 'mongoose';
import { LIMITS } from '@/lib/constants';

const PhotoLimitRequestSchema = new mongoose.Schema(
  {
    pageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Page',
      required: true,
    },
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    currentLimit: {
      type: Number,
      required: true,
      min: LIMITS.MAX_PHOTOS_PER_PAGE,
      max: LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
    },
    requestedLimit: {
      type: Number,
      required: true,
      min: LIMITS.MAX_PHOTOS_PER_PAGE + 1,
      max: LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    adminNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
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

// Strictly enforce at most ONE pending request per page at the database level.
PhotoLimitRequestSchema.index(
  { pageId: 1 },
  {
    name: 'uniq_pending_photo_limit_per_page',
    unique: true,
    partialFilterExpression: { status: 'pending' },
  }
);

export const PhotoLimitRequest =
  mongoose.models.PhotoLimitRequest ||
  mongoose.model('PhotoLimitRequest', PhotoLimitRequestSchema);
