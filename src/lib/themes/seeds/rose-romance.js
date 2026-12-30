export const roseRomance = {
  slug: 'rose-romance',
  name: 'Rose Romance',
  description:
    'Deep velvet burgundy with rose petals, a birthday wish, a candle to blow out, and a blooming rose finale.',
  templateId: 'midnight_envelope',
  occasions: ['birthday', 'valentines_day', 'anniversary', 'proposal'],
  recipientTypes: ['partner'],
  status: 'approved',
  source: 'seed',
  palette: {
    bg: '#1c0d12',
    surface: '#2b141c',
    surfaceElevated: '#3a1c26',
    text: '#fbf2ee',
    muted: '#d2b2ba',
    accent: '#e898a8',
    accentSoft: '#4f2231',
    accentContrast: '#1c0d12',
    border: '#572a39',
  },
  fonts: {
    display: 'cormorant',
    body: 'jakarta',
    script: 'caveat',
  },
  background: {
    type: 'radial-glow',
    primary:
      'radial-gradient(circle at 50% 22%, rgba(232, 152, 168, 0.22) 0%, rgba(28, 13, 18, 0) 62%)',
    secondary: 'linear-gradient(180deg, #241016 0%, #15090d 100%)',
    grainOpacity: 0.03,
  },
  motion: {
    preset: 'candle-calm',
    durationScale: 1.05,
  },
  decorations: {
    motifSet: 'rose-botanical',
    envelopeSealColor: '#a63653',
    glowColor: '#e898a8',
    dividerStyle: 'flourish',
  },
  experience: {
    opening: 'petal-envelope',
    backgroundEffect: 'floating-petals',
    photoTransition: 'silk-dissolve',
    finale: 'rose-bloom',
    greetingBeat: 'birthday-headline',
    audioTrack: null,
  },
  licenseNotes:
    'Original Momently palette and inline SVG rose, petal, and candle artwork. Uses Google Fonts under SIL OFL 1.1.',
};
