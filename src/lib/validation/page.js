import { z } from 'zod';
import {
  BUILT_TEMPLATE_IDS,
  LANGUAGE_IDS,
  LIMITS,
  OCCASION_IDS,
  RECIPIENT_RELATION_IDS,
  RECIPIENT_TYPE_IDS,
} from '@/lib/constants';

export const herNightSchema = z.object({
  nickname: z.string().trim().max(80).default(''),
  lockedLine: z.string().trim().max(LIMITS.MAX_HER_NIGHT_LINE_LENGTH).default(''),
  lanternLine: z.string().trim().max(LIMITS.MAX_HER_NIGHT_LINE_LENGTH).default(''),
  heartsMessage: z.string().trim().max(LIMITS.MAX_CAPTION_LENGTH).default(''),
  wishPrompt: z.string().trim().max(LIMITS.MAX_HER_NIGHT_LINE_LENGTH).default(''),
  wishDoneText: z.string().trim().max(LIMITS.MAX_HER_NIGHT_LINE_LENGTH).default(''),
  endingLeadIn: z.string().trim().max(LIMITS.MAX_HER_NIGHT_LINE_LENGTH).default(''),
  endingBridge: z.string().trim().max(LIMITS.MAX_HER_NIGHT_LINE_LENGTH).default(''),
  promises: z
    .array(z.string().trim().max(LIMITS.MAX_PROMISE_LENGTH))
    .max(LIMITS.MAX_PROMISES_PER_PAGE)
    .default([]),
  enableHeartsTask: z.boolean().default(true),
  enableScratchTask: z.boolean().default(true),
  enablePuzzleTask: z.boolean().default(true),
});

export const DEFAULT_HER_NIGHT_CONFIG = {
  nickname: '',
  lockedLine: '',
  lanternLine: '',
  heartsMessage: '',
  wishPrompt: '',
  wishDoneText: '',
  endingLeadIn: '',
  endingBridge: '',
  promises: [],
  enableHeartsTask: true,
  enableScratchTask: true,
  enablePuzzleTask: true,
};

export function normalizeHerNightConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    nickname: typeof src.nickname === 'string' ? src.nickname : '',
    lockedLine: typeof src.lockedLine === 'string' ? src.lockedLine : '',
    lanternLine: typeof src.lanternLine === 'string' ? src.lanternLine : '',
    heartsMessage: typeof src.heartsMessage === 'string' ? src.heartsMessage : '',
    wishPrompt: typeof src.wishPrompt === 'string' ? src.wishPrompt : '',
    wishDoneText: typeof src.wishDoneText === 'string' ? src.wishDoneText : '',
    endingLeadIn: typeof src.endingLeadIn === 'string' ? src.endingLeadIn : '',
    endingBridge: typeof src.endingBridge === 'string' ? src.endingBridge : '',
    promises: Array.isArray(src.promises)
      ? src.promises
          .map((item) => (typeof item === 'string' ? item.trim() : ''))
          .filter(Boolean)
          .slice(0, LIMITS.MAX_PROMISES_PER_PAGE)
      : [],
    enableHeartsTask: src.enableHeartsTask !== false,
    enableScratchTask: src.enableScratchTask !== false,
    enablePuzzleTask: src.enablePuzzleTask !== false,
  };
}

export const createPageSchema = z
  .object({
    occasion: z.enum(OCCASION_IDS),
    recipientType: z.enum(RECIPIENT_TYPE_IDS).default('partner'),
    recipientRelation: z.enum(['', ...RECIPIENT_RELATION_IDS]).default(''),
    togetherSince: z.string().nullable().optional(),
    templateId: z.enum(BUILT_TEMPLATE_IDS),
    themeSlug: z.string().trim().min(2).max(64),
    language: z.enum(LANGUAGE_IDS).default('en'),
    recipientName: z.string().trim().min(1, 'Recipient name is required.').max(80),
    senderName: z.string().trim().max(80).default(''),
    headline: z.string().trim().max(LIMITS.MAX_HEADLINE_LENGTH).default(''),
    message: z
      .string()
      .trim()
      .min(1, 'Please write a short message.')
      .max(LIMITS.MAX_MESSAGE_LENGTH),
    finalRevealText: z.string().trim().max(LIMITS.MAX_REVEAL_TEXT_LENGTH).default(''),
    reasons: z
      .array(z.string().trim().max(LIMITS.MAX_REASON_LENGTH))
      .max(LIMITS.MAX_REASONS_PER_PAGE)
      .default([]),
    herNight: herNightSchema.optional(),
    showCountdown: z.boolean().default(false),
    revealAt: z.string().datetime({ offset: true }).nullable().optional(),
    passcode: z
      .string()
      .min(
        LIMITS.MIN_PASSCODE_LENGTH,
        `Passcode must be at least ${LIMITS.MIN_PASSCODE_LENGTH} characters.`
      )
      .max(LIMITS.MAX_PASSCODE_LENGTH),
  })
  .superRefine((data, ctx) => {
    if (data.showCountdown && !data.revealAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['revealAt'],
        message: 'Choose a reveal date and time when countdown is enabled.',
      });
    }
  });

export const updatePageSchema = z.object({
  occasion: z.enum(OCCASION_IDS).optional(),
  recipientType: z.enum(RECIPIENT_TYPE_IDS).optional(),
  recipientRelation: z.enum(['', ...RECIPIENT_RELATION_IDS]).optional(),
  togetherSince: z.string().nullable().optional(),
  templateId: z.enum(BUILT_TEMPLATE_IDS).optional(),
  themeSlug: z.string().trim().min(2).max(64).optional(),
  language: z.enum(LANGUAGE_IDS).optional(),
  recipientName: z.string().trim().min(1).max(80).optional(),
  senderName: z.string().trim().max(80).optional(),
  headline: z.string().trim().max(LIMITS.MAX_HEADLINE_LENGTH).optional(),
  message: z.string().trim().min(1).max(LIMITS.MAX_MESSAGE_LENGTH).optional(),
  finalRevealText: z.string().trim().max(LIMITS.MAX_REVEAL_TEXT_LENGTH).optional(),
  reasons: z
    .array(z.string().trim().max(LIMITS.MAX_REASON_LENGTH))
    .max(LIMITS.MAX_REASONS_PER_PAGE)
    .optional(),
  herNight: herNightSchema.optional(),
  showCountdown: z.boolean().optional(),
  revealAt: z.string().datetime({ offset: true }).nullable().optional(),
  passcode: z
    .string()
    .min(LIMITS.MIN_PASSCODE_LENGTH)
    .max(LIMITS.MAX_PASSCODE_LENGTH)
    .optional(),
});

export function serializeOwnerPage(page, photoCount = 0) {
  return {
    id: page._id.toString(),
    slug: page.slug,
    occasion: page.occasion,
    recipientType: page.recipientType || 'partner',
    recipientRelation: page.recipientRelation || '',
    togetherSince: page.togetherSince ? new Date(page.togetherSince).toISOString() : null,
    templateId: page.templateId,
    themeSlug: page.themeSlug,
    language: page.language || 'en',
    status: page.status,
    recipientName: page.recipientName,
    senderName: page.senderName || '',
    headline: page.headline || '',
    message: page.message || '',
    finalRevealText: page.finalRevealText || '',
    reasons: Array.isArray(page.reasons) ? page.reasons.filter(Boolean) : [],
    herNight: normalizeHerNightConfig(page.herNight),
    showCountdown: Boolean(page.showCountdown),
    revealAt: page.revealAt ? new Date(page.revealAt).toISOString() : null,
    passcodeRequired: Boolean(page.passcodeRequired),
    accessVersion: Number(page.accessVersion) || 1,
    photoLimit: Math.min(
      LIMITS.ABSOLUTE_MAX_PHOTOS_PER_PAGE,
      Math.max(LIMITS.MAX_PHOTOS_PER_PAGE, Number(page.photoLimit) || LIMITS.MAX_PHOTOS_PER_PAGE)
    ),
    isDisabled: Boolean(page.isDisabled),
    disabledReason: page.disabledReason || '',
    photoCount,
    createdAt: page.createdAt ? new Date(page.createdAt).toISOString() : null,
    updatedAt: page.updatedAt ? new Date(page.updatedAt).toISOString() : null,
    publishedAt: page.publishedAt ? new Date(page.publishedAt).toISOString() : null,
  };
}
