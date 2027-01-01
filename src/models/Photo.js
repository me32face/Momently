import mongoose from 'mongoose';
import { LIMITS } from '@/lib/constants';

const PhotoSchema = new mongoose.Schema(
  {
    pageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Page',
      required: true,
      index: true,
    },
    // Nullable for now; used when yearly chapters UI ships later.
    chapterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chapter',
      default: null,
      index: true,
    },
    cloudinaryPublicId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    resourceType: {
      type: String,
      enum: ['image'],
      default: 'image',
    },
    width: {
      type: Number,
      required: true,
      min: 1,
    },
    height: {
      type: Number,
      required: true,
      min: 1,
    },
    bytes: {
      type: Number,
      required: true,
      max: LIMITS.MAX_PHOTO_BYTES,
    },
    format: {
      type: String,
      enum: ['jpeg', 'jpg', 'png', 'webp'],
      required: true,
    },
    caption: {
      type: String,
      trim: true,
      maxlength: LIMITS.MAX_CAPTION_LENGTH,
      default: '',
    },
    milestoneDate: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    order: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    // Used by Blush Love Story when a page has more than 10 photos.
    selectedForHeart: {
      type: Boolean,
      default: false,
    },
    // Optional scene role for Her Night: standard, first ("The day I knew"),
    // secret (scratch-off task), or puzzle (3x3 swap puzzle).
    photoRole: {
      type: String,
      enum: ['standard', 'first', 'secret', 'puzzle'],
      default: 'standard',
    },
  },
  {
    timestamps: true,
  }
);

PhotoSchema.index({ pageId: 1, order: 1 });

export const Photo = mongoose.models.Photo || mongoose.model('Photo', PhotoSchema);
