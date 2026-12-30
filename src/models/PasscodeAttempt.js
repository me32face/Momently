import mongoose from 'mongoose';

// Tracks failed passcode attempts both per IP+page and across a whole page.
const PasscodeAttemptSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    pageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Page',
      required: true,
      index: true,
    },
    scope: {
      type: String,
      enum: ['ip_page', 'page'],
      required: true,
    },
    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    lockedUntil: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 },
    },
  },
  {
    timestamps: true,
  }
);

export const PasscodeAttempt =
  mongoose.models.PasscodeAttempt || mongoose.model('PasscodeAttempt', PasscodeAttemptSchema);
