import { z } from 'zod';
import { OCCASION_IDS, RECIPIENT_TYPE_IDS, TEMPLATE_IDS } from '@/lib/constants';

const hexColorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Expected a valid hex color.');

export const FONT_KEYS = ['cormorant', 'playfair', 'jakarta', 'caveat', 'fredoka', 'nunito'];

export const OPENING_KEYS = [
  'wax-envelope',
  'petal-envelope',
  'scrapbook-cover',
  'gift-ribbon-pop',
  'golden-book',
  'starry-night',
];
export const BACKGROUND_EFFECT_KEYS = [
  'candle-glow',
  'floating-petals',
  'floating-hearts-petals',
  'confetti-drift',
  'gold-dust',
  'spark-drift',
  'none',
];
export const PHOTO_TRANSITION_KEYS = [
  'soft-fade',
  'silk-dissolve',
  'polaroid-fall',
  'spring-snap',
  'timeline-reveal',
  'film-strip',
];
export const FINALE_KEYS = [
  'candle-note',
  'rose-bloom',
  'heart-collage',
  'confetti-burst',
  'golden-toast',
  'fireworks-2027',
];

export const themeExperienceSchema = z.object({
  opening: z.enum(OPENING_KEYS).default('wax-envelope'),
  backgroundEffect: z.enum(BACKGROUND_EFFECT_KEYS).default('candle-glow'),
  photoTransition: z.enum(PHOTO_TRANSITION_KEYS).default('soft-fade'),
  finale: z.enum(FINALE_KEYS).default('candle-note'),
  greetingBeat: z.enum(['none', 'birthday-headline']).default('none'),
  audioTrack: z
    .object({
      title: z.string().max(100),
      src: z.string().max(300),
      license: z.string().max(200),
    })
    .nullable()
    .default(null),
});

export const themeSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(64)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens.'),
  name: z.string().min(2).max(60),
  description: z.string().min(4).max(180).optional(),
  templateId: z.enum(TEMPLATE_IDS),
  occasions: z.array(z.enum(OCCASION_IDS)).min(1),
  recipientTypes: z.array(z.enum(RECIPIENT_TYPE_IDS)).min(1).default(['partner']),
  status: z.enum(['draft', 'approved', 'rejected']).default('draft'),
  source: z.enum(['seed', 'manual', 'ai_generated']).default('seed'),
  palette: z.object({
    bg: hexColorSchema,
    surface: hexColorSchema,
    surfaceElevated: hexColorSchema,
    text: hexColorSchema,
    muted: hexColorSchema,
    accent: hexColorSchema,
    accentSoft: hexColorSchema,
    accentContrast: hexColorSchema,
    border: hexColorSchema,
  }),
  fonts: z.object({
    display: z.enum(FONT_KEYS),
    body: z.enum(FONT_KEYS),
    script: z.enum(FONT_KEYS).default('caveat'),
  }),
  background: z.object({
    type: z.enum(['solid', 'radial-glow', 'paper-grain', 'linear-gradient']),
    primary: z.string().max(320),
    secondary: z.string().max(320).optional(),
    grainOpacity: z.number().min(0).max(0.25).default(0.05),
  }),
  motion: z.object({
    preset: z.enum(['candle-calm', 'editorial-drift', 'paper-soft', 'bouncy-pop', 'midnight-spark']),
    durationScale: z.number().min(0.6).max(1.5).default(1),
  }),
  decorations: z.object({
    motifSet: z
      .enum([
        'candle-wax',
        'rose-botanical',
        'scrapbook-doodles',
        'timeline-botanical',
        'party-stickers',
        'new-year-lamps',
        'none',
      ])
      .default('none'),
    envelopeSealColor: hexColorSchema.optional(),
    glowColor: hexColorSchema.optional(),
    dividerStyle: z.enum(['hairline', 'dotted', 'flourish']).default('hairline'),
  }),
  experience: themeExperienceSchema.default({
    opening: 'wax-envelope',
    backgroundEffect: 'candle-glow',
    photoTransition: 'soft-fade',
    finale: 'candle-note',
    greetingBeat: 'none',
    audioTrack: null,
  }),
  licenseNotes: z.string().min(4).max(400),
});

export const DEFAULT_THEME_EXPERIENCE = {
  opening: 'wax-envelope',
  backgroundEffect: 'candle-glow',
  photoTransition: 'soft-fade',
  finale: 'candle-note',
  greetingBeat: 'none',
  audioTrack: null,
};

export function resolveThemeExperience(theme) {
  return {
    ...DEFAULT_THEME_EXPERIENCE,
    ...(theme?.experience || {}),
  };
}

export function validateThemeData(raw) {
  return themeSchema.parse(raw);
}
