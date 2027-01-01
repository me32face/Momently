export const herNight = {
  slug: 'her-night',
  name: 'Her Night',
  description:
    'A quiet, magical night sky for her birthday: star cover, lantern, letter, Polaroids, three skippable games, promises, and candles.',
  templateId: 'her_night',
  occasions: ['birthday'],
  recipientTypes: ['partner'],
  status: 'approved',
  source: 'seed',
  palette: {
    bg: '#160a26',
    surface: '#24123b',
    surfaceElevated: '#3d1d5c',
    text: '#fbf6f1',
    muted: '#d8c9df',
    accent: '#e9c98c',
    accentSoft: '#e58fa8',
    accentContrast: '#160a26',
    border: '#5e3b7a',
  },
  fonts: {
    display: 'cormorant',
    body: 'jakarta',
    script: 'caveat',
  },
  background: {
    type: 'linear-gradient',
    primary: '#160a26',
    secondary: '#3d1d5c',
    grainOpacity: 0.04,
  },
  motion: {
    preset: 'candle-calm',
    durationScale: 1.05,
  },
  decorations: {
    motifSet: 'candle-wax',
    envelopeSealColor: '#e9c98c',
    glowColor: '#7a3b5e',
    dividerStyle: 'hairline',
  },
  experience: {
    opening: 'starry-night',
    backgroundEffect: 'spark-drift',
    photoTransition: 'silk-dissolve',
    finale: 'candle-note',
    greetingBeat: 'birthday-headline',
    audioTrack: null,
  },
  licenseNotes:
    'Original Momently SVG stars, sky lantern, gift box, cake, fireworks canvas, and Polaroid framing. Google Fonts (Cormorant Garamond, Plus Jakarta Sans, Caveat) under SIL OFL 1.1. Demo sample photos are CC0 and never saved to user pages.',
};
