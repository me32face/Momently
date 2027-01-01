export const OCCASIONS = [
  { id: 'birthday', label: 'Birthday', shortLabel: 'Birthday' },
  { id: 'anniversary', label: 'Anniversary', shortLabel: 'Anniversary' },
  { id: 'wedding', label: 'Wedding', shortLabel: 'Wedding' },
  { id: 'proposal', label: 'Proposal', shortLabel: 'Proposal' },
  { id: 'valentines_day', label: "Valentine's Day", shortLabel: "Valentine's" },
  { id: 'onam', label: 'Onam', shortLabel: 'Onam' },
  { id: 'vishu', label: 'Vishu', shortLabel: 'Vishu' },
  { id: 'eid', label: 'Eid', shortLabel: 'Eid' },
  { id: 'christmas', label: 'Christmas', shortLabel: 'Christmas' },
  { id: 'new_year', label: 'New Year', shortLabel: 'New Year' },
  { id: 'other', label: 'Celebration', shortLabel: 'Other' },
];

export const OCCASION_IDS = OCCASIONS.map((item) => item.id);

export const RECIPIENT_TYPES = [
  { id: 'partner', label: 'Partner' },
  { id: 'friend', label: 'Friend' },
  { id: 'family', label: 'Family' },
];

export const RECIPIENT_TYPE_IDS = RECIPIENT_TYPES.map((item) => item.id);

export const RECIPIENT_RELATIONS = [
  { id: 'mum', label: 'Mum' },
  { id: 'dad', label: 'Dad' },
  { id: 'sibling', label: 'Sibling' },
  { id: 'cousin', label: 'Cousin' },
];

export const RECIPIENT_RELATION_IDS = RECIPIENT_RELATIONS.map((item) => item.id);

export const TEMPLATES = [
  {
    id: 'midnight_envelope',
    name: 'Midnight Envelope',
    tagline: 'Dark candlelit canvas with a letter that unfolds',
    bestFor: 'Partner birthday & intimate notes',
    defaultOccasions: ['birthday', 'proposal', 'valentines_day'],
    built: true,
    accentPreview: '#d6a461',
    bgPreview: '#120f0d',
  },
  {
    id: 'blush_love_story',
    name: 'Blush Love Story',
    tagline: 'Handmade scrapbook with Polaroids, flip notes, and a heart collage',
    bestFor: 'Partner birthdays, anniversaries & love notes',
    defaultOccasions: ['birthday', 'anniversary', 'valentines_day', 'proposal'],
    built: true,
    accentPreview: '#b8324f',
    bgPreview: '#fdf6ef',
  },
  {
    id: 'party_pop',
    name: 'Party Pop',
    tagline: 'Sticker-book birthday surprise with gift box, balloons, and candles',
    bestFor: 'Friends & loud, funny birthdays',
    defaultOccasions: ['birthday'],
    built: true,
    accentPreview: '#FF6B57',
    bgPreview: '#FFF6E9',
  },
  {
    id: 'year_rewind',
    name: 'Year Rewind',
    tagline: '2026 memory rewind with thank-you notes and fireworks into 2027',
    bestFor: 'Partner, friends & family on New Year',
    defaultOccasions: ['new_year'],
    built: true,
    accentPreview: '#e6b3bd',
    bgPreview: '#1c1026',
  },
  {
    id: 'her_night',
    name: 'Her Night',
    tagline: 'Quiet, magical night sky with polaroids, star reasons, tasks, and candles',
    bestFor: 'Partner birthdays',
    defaultOccasions: ['birthday'],
    built: true,
    accentPreview: '#e9c98c',
    bgPreview: '#160a26',
  },
  {
    id: 'story_timeline',
    name: 'Story Timeline',
    tagline: 'Scroll calmly through milestones and years together',
    bestFor: 'Anniversaries & relationship stories',
    defaultOccasions: ['anniversary', 'wedding', 'proposal'],
    built: true,
    accentPreview: '#9e5a3c',
    bgPreview: '#f7f1e6',
  },
  {
    id: 'polaroid_scrapbook',
    name: 'Polaroid Scrapbook',
    tagline: 'Taped photos and handwritten captions',
    bestFor: 'Friends & shared adventures',
    defaultOccasions: ['birthday', 'other'],
    built: false,
    accentPreview: '#3d5a80',
    bgPreview: '#f4f1ea',
  },
  {
    id: 'kasavu',
    name: 'Kasavu',
    tagline: 'Cream and woven gold with restrained traditional motion',
    bestFor: 'Kerala weddings, Onam & Vishu',
    defaultOccasions: ['wedding', 'onam', 'vishu'],
    built: false,
    accentPreview: '#b68d2e',
    bgPreview: '#fbf7ec',
  },
  {
    id: 'confetti_pop',
    name: 'Confetti Pop',
    tagline: 'Bright, warm and playful celebration story',
    bestFor: 'Kids, family & joyful milestones',
    defaultOccasions: ['birthday', 'christmas', 'eid'],
    built: false,
    accentPreview: '#e05a47',
    bgPreview: '#fff9f2',
  },
];

export const TEMPLATE_IDS = TEMPLATES.map((item) => item.id);
export const BUILT_TEMPLATE_IDS = TEMPLATES.filter((item) => item.built).map((item) => item.id);

export const LANGUAGES = [
  { id: 'en', label: 'English' },
  { id: 'ml', label: 'Malayalam (മലയാളം)' },
  { id: 'hi', label: 'Hindi (हिन्दी)' },
];

export const LANGUAGE_IDS = LANGUAGES.map((item) => item.id);

export const LIMITS = {
  MAX_PHOTOS_PER_PAGE: 10,
  ABSOLUTE_MAX_PHOTOS_PER_PAGE: 30,
  DEFAULT_MAX_PAGES_PER_USER: 3,
  ABSOLUTE_MAX_PAGES_PER_USER: 50,
  DEFAULT_MAX_PHOTOS_PER_USER: 60,
  ABSOLUTE_MAX_PHOTOS_PER_USER: 500,
  HEART_COLLAGE_MAX_PHOTOS: 10,
  MAX_PHOTO_BYTES: 2 * 1024 * 1024, // 2 MB compressed ceiling
  MIN_PASSCODE_LENGTH: 6,
  MAX_PASSCODE_LENGTH: 64,
  MAX_HEADLINE_LENGTH: 120,
  MAX_MESSAGE_LENGTH: 4000,
  MAX_REVEAL_TEXT_LENGTH: 600,
  MAX_CAPTION_LENGTH: 240,
  MAX_REASONS_PER_PAGE: 12,
  MAX_REASON_LENGTH: 180,
  MAX_PROMISES_PER_PAGE: 3,
  MAX_PROMISE_LENGTH: 180,
  MAX_HER_NIGHT_LINE_LENGTH: 140,
  PASSCODE_MAX_ATTEMPTS_PER_IP_PAGE: 5,
  PASSCODE_MAX_ATTEMPTS_PER_PAGE: 25,
  PASSCODE_WINDOW_MINUTES: 15,
};

export const REPORT_REASONS = [
  { id: 'harassment', label: 'Harassment or abuse' },
  { id: 'privacy', label: 'Private photos shared without consent' },
  { id: 'inappropriate', label: 'Inappropriate or harmful content' },
  { id: 'spam', label: 'Spam or scam' },
  { id: 'other', label: 'Other concern' },
];
