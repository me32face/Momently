import mongoose from 'mongoose';
import { LANGUAGE_IDS } from '@/lib/constants';

// Schema-ready for friend wishes via invite link and voice notes.
// Wishes always start as `pending` and require owner approval before display.
const WishSchema = new mongoose.Schema(
  {
    pageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Page',
      required: true,
      index: true,
    },
    authorName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    voiceNotePublicId: {
      type: String,
      default: null,
    },
    voiceDurationSec: {
      type: Number,
      min: 0,
      max: 180,
      default: null,
    },
    language: {
      type: String,
      enum: LANGUAGE_IDS,
      default: 'en',
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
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

WishSchema.index({ pageId: 1, approvalStatus: 1, createdAt: -1 });

export const Wish = mongoose.models.Wish || mongoose.model('Wish', WishSchema);
