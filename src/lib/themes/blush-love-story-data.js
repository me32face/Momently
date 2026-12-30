/**
 * Standalone theme definition for "Blush Love Story".
 * Intentionally NOT connected to the editor or seeded into MongoDB until approved.
 */
export const blushLoveStoryTheme = {
  slug: 'blush-love-story',
  name: 'Blush Love Story',
  description:
    'Handmade cream-and-blush scrapbook with washi tape, Polaroids, flip notes, a self-writing letter, and a heart collage finale.',
  templateId: 'blush_love_story',
  occasions: ['birthday', 'anniversary', 'valentines_day', 'proposal'],
  recipientTypes: ['partner'],
  palette: {
    bg: '#fdf6ef',
    surface: '#fffaf5',
    surfaceElevated: '#f8dde3',
    text: '#3b2428',
    muted: '#7a585e',
    accent: '#b8324f',
    accentSoft: '#f6d5dd',
    accentContrast: '#fffaf5',
    border: '#e7cbd0',
  },
  fonts: {
    display: 'cormorant',
    body: 'jakarta',
    script: 'caveat',
  },
};
