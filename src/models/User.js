import mongoose from 'mongoose';
import { LANGUAGE_IDS } from '@/lib/constants';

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
  },
  {
    timestamps: true,
  }
);

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
