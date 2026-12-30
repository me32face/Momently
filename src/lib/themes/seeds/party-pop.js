export const partyPop = {
  slug: 'party-pop',
  name: 'Party Pop',
  description:
    'Loud, funny sticker-book birthday surprise with a hopping gift box, poppable memory balloons, a 5-candle cake, and a Polaroid wall.',
  templateId: 'party_pop',
  occasions: ['birthday'],
  recipientTypes: ['friend'],
  status: 'approved',
  source: 'seed',
  palette: {
    bg: '#FFF6E9',
    surface: '#FFFFFF',
    surfaceElevated: '#FFC23C',
    text: '#251B2E',
    muted: '#574863',
    accent: '#FF6B57',
    accentSoft: '#FFC9D6',
    accentContrast: '#251B2E',
    border: '#251B2E',
  },
  fonts: {
    display: 'fredoka',
    body: 'nunito',
    script: 'caveat',
  },
  background: {
    type: 'solid',
    primary: '#FFF6E9',
    secondary: '#1FB5A8',
    grainOpacity: 0,
  },
  motion: {
    preset: 'bouncy-pop',
    durationScale: 0.9,
  },
  decorations: {
    motifSet: 'party-stickers',
    envelopeSealColor: '#1FB5A8',
    glowColor: '#FFC23C',
    dividerStyle: 'dotted',
  },
  experience: {
    opening: 'gift-ribbon-pop',
    backgroundEffect: 'confetti-drift',
    photoTransition: 'spring-snap',
    finale: 'confetti-burst',
    greetingBeat: 'birthday-headline',
    audioTrack: null,
  },
  licenseNotes:
    'Original Momently sticker-book SVG art, gift box, balloons, cake, confetti, and wavy dividers. Google Fonts (Fredoka, Nunito, Caveat) under SIL OFL 1.1.',
};