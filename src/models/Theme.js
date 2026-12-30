import mongoose from 'mongoose';
import { OCCASION_IDS, RECIPIENT_TYPE_IDS, TEMPLATE_IDS } from '@/lib/constants';
import {
  BACKGROUND_EFFECT_KEYS,
  FINALE_KEYS,
  FONT_KEYS,
  OPENING_KEYS,
  PHOTO_TRANSITION_KEYS,
} from '@/lib/themes/schema';

const ThemeSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 180,
      default: '',
    },
    templateId: {
      type: String,
      enum: TEMPLATE_IDS,
      required: true,
      index: true,
    },
    occasions: {
      type: [String],
      enum: OCCASION_IDS,
      required: true,
    },
    recipientTypes: {
      type: [String],
      enum: RECIPIENT_TYPE_IDS,
      default: ['partner'],
    },
    status: {
      type: String,
      enum: ['draft', 'approved', 'rejected'],
      default: 'draft',
      index: true,
    },
    source: {
      type: String,
      enum: ['seed', 'manual', 'ai_generated'],
      default: 'seed',
    },
    palette: {
      bg: { type: String, required: true },
      surface: { type: String, required: true },
      surfaceElevated: { type: String, required: true },
      text: { type: String, required: true },
      muted: { type: String, required: true },
      accent: { type: String, required: true },
      accentSoft: { type: String, required: true },
      accentContrast: { type: String, required: true },
      border: { type: String, required: true },
    },
    fonts: {
      display: { type: String, enum: FONT_KEYS, required: true },
      body: { type: String, enum: FONT_KEYS, required: true },
      script: { type: String, enum: FONT_KEYS, default: 'caveat' },
    },
    background: {
      type: {
        type: String,
        enum: ['solid', 'radial-glow', 'paper-grain', 'linear-gradient'],
        required: true,
      },
      primary: { type: String, required: true },
      secondary: { type: String, default: '' },
      grainOpacity: { type: Number, min: 0, max: 0.25, default: 0.04 },
    },
    motion: {
      preset: {
        type: String,
        enum: ['candle-calm', 'editorial-drift', 'paper-soft'],
        required: true,
      },
      durationScale: { type: Number, min: 0.6, max: 1.5, default: 1 },
    },
    decorations: {
      motifSet: {
        type: String,
        enum: ['candle-wax', 'rose-botanical', 'scrapbook-doodles', 'timeline-botanical', 'none'],
        default: 'none',
      },
      envelopeSealColor: { type: String, default: '' },
      glowColor: { type: String, default: '' },
      dividerStyle: {
        type: String,
        enum: ['hairline', 'dotted', 'flourish'],
        default: 'hairline',
      },
    },
    experience: {
      opening: { type: String, enum: OPENING_KEYS, default: 'wax-envelope' },
      backgroundEffect: {
        type: String,
        enum: BACKGROUND_EFFECT_KEYS,
        default: 'candle-glow',
      },
      photoTransition: {
        type: String,
        enum: PHOTO_TRANSITION_KEYS,
        default: 'soft-fade',
      },
      finale: { type: String, enum: FINALE_KEYS, default: 'candle-note' },
      greetingBeat: {
        type: String,
        enum: ['none', 'birthday-headline'],
        default: 'none',
      },
      audioTrack: {
        type: new mongoose.Schema(
          {
            title: { type: String, maxlength: 100 },
            src: { type: String, maxlength: 300 },
            license: { type: String, maxlength: 200 },
          },
          { _id: false }
        ),
        default: null,
      },
    },
    licenseNotes: {
      type: String,
      required: true,
      maxlength: 400,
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

ThemeSchema.index({ templateId: 1, status: 1 });

export const Theme = mongoose.models.Theme || mongoose.model('Theme', ThemeSchema);
