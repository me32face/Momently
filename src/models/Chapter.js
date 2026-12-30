import mongoose from 'mongoose';

// Schema-ready for yearly chapters on the same surprise page (UI added in a later step).
const ChapterSchema = new mongoose.Schema(
  {
    pageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Page',
      required: true,
      index: true,
    },
    year: {
      type: Number,
      required: true,
      min: 1900,
      max: 2200,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    message: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: '',
    },
    order: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

ChapterSchema.index({ pageId: 1, year: 1 });

export const Chapter = mongoose.models.Chapter || mongoose.model('Chapter', ChapterSchema);
