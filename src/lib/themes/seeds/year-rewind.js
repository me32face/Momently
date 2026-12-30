export const yearRewind = {
  slug: 'year-rewind',
  name: 'Year Rewind',
  description:
    'The Last Night of 2026: 11:59 opening, developing calendar prints, sealed thank-you letter, midnight fireworks by the water, and dawn wish lanterns.',
  templateId: 'year_rewind',
  occasions: ['new_year'],
  recipientTypes: ['partner', 'friend', 'family'],
  status: 'approved',
  source: 'seed',
  palette: {
    bg: '#1c1026',
    surface: '#2a1836',
    surfaceElevated: '#3b224a',
    text: '#fdf2f4',
    muted: '#d8bcc4',
    accent: '#e6b3bd',
    accentSoft: '#4c2642',
    accentContrast: '#1c1026',
    border: '#53355c',
  },
  fonts: {
    display: 'cormorant',
    body: 'jakarta',
    script: 'caveat',
  },
  background: {
    type: 'radial-glow',
    primary:
      'radial-gradient(circle at 50% 18%, rgba(230, 179, 189, 0.22) 0%, rgba(28, 16, 38, 0) 60%)',
    secondary: 'linear-gradient(180deg, #1c1026 0%, #271533 100%)',
    grainOpacity: 0.03,
  },
  motion: {
    preset: 'midnight-spark',
    durationScale: 1,
  },
  decorations: {
    motifSet: 'new-year-lamps',
    envelopeSealColor: '#e6b3bd',
    glowColor: '#f3d1d9',
    dividerStyle: 'hairline',
  },
  experience: {
    opening: 'starry-night',
    backgroundEffect: 'spark-drift',
    photoTransition: 'film-strip',
    finale: 'fireworks-2027',
    greetingBeat: 'none',
    audioTrack: null,
  },
  licenseNotes:
    'Original Momently SVG fireworks, heart bursts, neon confetti, hanging lamps, and sparks. Google Fonts under SIL OFL 1.1.',
};