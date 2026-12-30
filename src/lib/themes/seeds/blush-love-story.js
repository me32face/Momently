export const blushLoveStory = {
  slug: 'blush-love-story',
  name: 'Blush Love Story',
  description:
    'Handmade cream-and-blush scrapbook with washi tape, Polaroids, flip notes, a self-writing letter, and a heart collage.',
  templateId: 'blush_love_story',
  occasions: ['birthday', 'anniversary', 'valentines_day', 'proposal'],
  recipientTypes: ['partner'],
  status: 'approved',
  source: 'seed',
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
  background: {
    type: 'paper-grain',
    primary:
      'radial-gradient(circle at 15% 10%, rgba(248, 221, 227, 0.78) 0%, rgba(253, 246, 239, 0) 52%)',
    secondary: 'linear-gradient(180deg, #fdf6ef 0%, #faeef0 100%)',
    grainOpacity: 0.05,
  },
  motion: {
    preset: 'paper-soft',
    durationScale: 1,
  },
  decorations: {
    motifSet: 'scrapbook-doodles',
    envelopeSealColor: '#b8324f',
    glowColor: '#f6d5dd',
    dividerStyle: 'dotted',
  },
  experience: {
    opening: 'scrapbook-cover',
    backgroundEffect: 'floating-hearts-petals',
    photoTransition: 'polaroid-fall',
    finale: 'heart-collage',
    greetingBeat: 'none',
    audioTrack: null,
  },
  licenseNotes:
    'Original Momently scrapbook palette, SVG paper grain, washi tape, doodles, hearts, candle, and heart collage. Google Fonts under SIL OFL 1.1.',
};
