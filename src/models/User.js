import mongoose from 'mongoose';
import { LANGUAGE_IDS, LIMITS } from '@/lib/constants';

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    googleId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    preferredLang: {
      type: String,
      enum: LANGUAGE_IDS,
      default: 'en',
    },
    // Account-level free-tier quotas (admin can raise these).
    pageLimit: {
      type: Number,
      default: LIMITS.DEFAULT_MAX_PAGES_PER_USER,
      min: 1,
      max: LIMITS.ABSOLUTE_MAX_PAGES_PER_USER,
    },
    totalPhotoLimit: {
      type: Number,
      default: LIMITS.DEFAULT_MAX_PHOTOS_PER_USER,
      min: 1,
      max: LIMITS.ABSOLUTE_MAX_PHOTOS_PER_USER,
    },
    // Atomic counters kept in sync to prevent parallel uploads/creates from exceeding limits.
    pageCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    photoCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalBytes: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
