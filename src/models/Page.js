import mongoose from 'mongoose';
import {
  LANGUAGE_IDS,
  LIMITS,
  OCCASION_IDS,
  RECIPIENT_RELATION_IDS,
  RECIPIENT_TYPE_IDS,
  TEMPLATE_IDS,
} from '@/lib/constants';

const PageSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    occasion: {
      type: String,
      enum: OCCASION_IDS,
      required: true,
      default: 'birthday',
    },
    recipientType: {
      type: String,
      enum: RECIPIENT_TYPE_IDS,
      default: 'partner',
    },
    recipientRelation: {
      type: String,
      enum: ['', ...RECIPIENT_RELATION_IDS],
      default: '',
    },
    // Optional start date for anniversary/timeline themes (e.g. Golden Years).
    togetherSince: {
      type: Date,
      default: null,
    },
    templateId: {
      type: String,
      enum: TEMPLATE_IDS,
      required: true,
      default: 'midnight_envelope',
    },
    themeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theme',
      default: null,
    },
    themeSlug: {
      type: String,
      trim: true,
      default: 'candlelit-obsidian',
    },
    language: {
      type: String,
      enum: LANGUAGE_IDS,
      default: 'en',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'published',
      index: true,
    },
    recipientName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    senderName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    headline: {
      type: String,
      trim: true,
      maxlength: LIMITS.MAX_HEADLINE_LENGTH,
      default: '',
    },
    message: {
      type: String,
      trim: true,
      maxlength: LIMITS.MAX_MESSAGE_LENGTH,
      default: '',
    },
    finalRevealText: {
      type: String,
      trim: true,
      maxlength: LIMITS.MAX_REVEAL_TEXT_LENGTH,
      default: '',
    },
    // Optional flip-card notes for scrapbook templates (e.g. Blush Love Story).
    reasons: {
      type: [String],
      default: [],
    },
    // Optional customizable fields for "Her Night" (partner birthday).
    herNight: {
      nickname: {
        type: String,
        trim: true,
        maxlength: 80,
        default: '',
      },
      lockedLine: {
        type: String,
        trim: true,
        maxlength: LIMITS.MAX_HER_NIGHT_LINE_LENGTH,
        default: '',
      },
      lanternLine: {
        type: String,
        trim: true,
        maxlength: LIMITS.MAX_HER_NIGHT_LINE_LENGTH,
        default: '',
      },
      heartsMessage: {
        type: String,
        trim: true,
        maxlength: LIMITS.MAX_CAPTION_LENGTH,
        default: '',
      },
      wishPrompt: {
        type: String,
        trim: true,
        maxlength: LIMITS.MAX_HER_NIGHT_LINE_LENGTH,
        default: '',
      },
      wishDoneText: {
        type: String,
        trim: true,
        maxlength: LIMITS.MAX_HER_NIGHT_LINE_LENGTH,
        default: '',
      },
      endingLeadIn: {
        type: String,
        trim: true,
        maxlength: LIMITS.MAX_HER_NIGHT_LINE_LENGTH,
        default: '',
      },
      endingBridge: {
        type: String,
        trim: true,
        maxlength: LIMITS.MAX_HER_NIGHT_LINE_LENGTH,
        default: '',
      },
      promises: {
        type: [String],
        default: [],
      },
      enableHeartsTask: {
        type: Boolean,
        default: true,
      },
      enableScratchTask: {
        type: Boolean,
        default: true,
      },
      enablePuzzleTask: {
        type: Boolean,
        default: true,
      },
    },
    // Always stored in UTC. Server never reveals content or photos before revealAt.
    revealAt: {
      type: Date,
      default: null,
    },
    showCountdown: {
      type: Boolean,
      default: false,
    },
    musicEnabled: {
      type: Boolean,
      default: false,
    },
    musicTrackId: {
      type: String,
      default: null,
    },
    passcodeRequired: {
      type: Boolean,
      default: true,
    },
    passcodeHash: {
      type: String,
      required: true,
      select: false,
    },
    // Incremented on passcode change or admin disable/re-enable to invalidate
    // existing unlock cookies immediately and bust private cached photo URLs.
    accessVersion: {
      type: Number,
      default: 1,
      min: 1,
    },
    // Approved photo cap for this page (default 10, absolute max 30).
    photoLimit: {
      type: Number,
      default: LIMITS.MAX_PHOTOS_PER_PAGE,
      min: LIMITS.MAX_PHOTOS_PER_PAGE,
      max: LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
    },
    // Atomic reservation counter so parallel uploads can never exceed photoLimit.
    photoCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Admin moderation controls
    isDisabled: {
      type: Boolean,
      default: false,
      index: true,
    },
    disabledReason: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    disabledAt: {
      type: Date,
      default: null,
    },
    disabledBy: {
      type: String,
      default: null,
    },
    reportCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Future-ready: friend wishes via invite link (owner approves before display)
    wishesEnabled: {
      type: Boolean,
      default: false,
    },
    wishInviteToken: {
      type: String,
      unique: true,
      sparse: true,
      default: undefined,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

PageSchema.index({ ownerId: 1, updatedAt: -1 });

export const Page = mongoose.models.Page || mongoose.model('Page', PageSchema);
