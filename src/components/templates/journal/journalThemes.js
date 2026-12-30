import { YEAR_REWIND_DEMO_PHOTOS } from '@/components/demo/yearRewindDemoData';

export const JOURNAL_SKINS = {
  partner: {
    id: 'partner',
    label: 'Partner',
    // Deep red leather cover
    coverBg: 'linear-gradient(145deg, #6d232e 0%, #4e1720 55%, #3c1018 100%)',
    coverBorder: '#8d3b46',
    coverText: '#f4dcc6',
    coverAccent: '#e6b89c',
    coverSpine: '#2c0b11',
    ribbonColor: '#9e3244',
    // Rose ink on aged paper
    inkPrimary: '#8a2942',
    inkBody: '#382226',
    inkMuted: '#725056',
    paperTint: 'rgba(253, 246, 242, 0.78)',
    paperHardTint: 'rgba(229, 222, 220, 0.88)',
    tapeBg: 'rgba(245, 224, 222, 0.76)',
    tapeBorder: 'rgba(182, 134, 132, 0.25)',
    stampColor: '#8a2942',
    // Section titles
    memoriesTitle: 'How we were',
    thankYouTitle: 'What got us through',
    futureTitle: 'Us in 2027',
    futureSub: 'Things I want us to do',
    // Decoration style
    decor: 'pressed-flowers',
    mount: 'tape',
    // Midnight fireworks look reuse
    fireworkLookId: 'partner',
    // Default sample copy
    defaultName: 'Meera',
    defaultSender: 'Akshay',
    thankYouNote:
      'Thank you for being the calmest corner of my whole year. On the rushed mornings, the long quiet drives, and the evenings when neither of us had the energy to cook — you made ordinary days feel soft and worth remembering.\n\nI kept this journal of our 2026 because I never want to forget how gentle it felt to walk through it beside you.',
    futureItems: [
      'Take one unhurried weekend trip with no alarm set',
      'Watch a sunrise by the water with thermos coffee',
      'Cook a whole dinner from scratch on a random Tuesday',
      'Keep writing down the tiny good moments every month',
    ],
    finalWish:
      'May 2027 be kinder, slower, and full of mornings we get to share. Happy New Year, my love.',
  },
  friend: {
    id: 'friend',
    label: 'Friend',
    // Stickered kraft cover
    coverBg: 'linear-gradient(150deg, #c19a6e 0%, #a87e52 58%, #8e663e 100%)',
    coverBorder: '#75512d',
    coverText: '#1b3561',
    coverAccent: '#1e4d8c',
    coverSpine: '#6d4b2b',
    ribbonColor: '#25589e',
    // Blue marker ink
    inkPrimary: '#1d4d8f',
    inkBody: '#202938',
    inkMuted: '#4e5d75',
    paperTint: 'rgba(250, 247, 238, 0.78)',
    paperHardTint: 'rgba(224, 226, 228, 0.88)',
    tapeBg: 'rgba(210, 228, 245, 0.72)',
    tapeBorder: 'rgba(92, 130, 168, 0.28)',
    stampColor: '#1d4d8f',
    // Section titles
    memoriesTitle: 'Chaos we survived',
    thankYouTitle: 'You were there',
    futureTitle: '2027 plans',
    futureSub: 'Things I want us to do',
    decor: 'tickets',
    mount: 'tape',
    fireworkLookId: 'friend',
    defaultName: 'Arjun',
    defaultSender: 'Your partner in crime',
    thankYouNote:
      'Real talk: 2026 had some genuinely bizarre plot twists, and I am ridiculously glad you were on the other end of every late-night call.\n\nThanks for laughing at the bad jokes, showing up on short notice, and never letting me take life too seriously.',
    futureItems: [
      'Finally take that road trip we keep planning in the group chat',
      'Find the absolute best midnight dosa spot in town',
      'Take more terribly lit photos at good concerts',
      'Never cancel coffee twice in the same week',
    ],
    finalWish:
      'Here is to louder laughs, shorter queues, and an unforgettable 2027 together. Happy New Year!',
  },
  family: {
    id: 'family',
    label: 'Family',
    // Cloth-bound cover
    coverBg: 'linear-gradient(145deg, #6b5b49 0%, #524536 60%, #41362a 100%)',
    coverBorder: '#82705b',
    coverText: '#f7eedc',
    coverAccent: '#e6cfa3',
    coverSpine: '#30271e',
    ribbonColor: '#8d653c',
    // Warm brown ink
    inkPrimary: '#6d4124',
    inkBody: '#30241b',
    inkMuted: '#6a5646',
    paperTint: 'rgba(252, 245, 232, 0.8)',
    paperHardTint: 'rgba(227, 221, 212, 0.9)',
    tapeBg: 'rgba(241, 229, 204, 0.82)',
    tapeBorder: 'rgba(154, 128, 86, 0.3)',
    stampColor: '#6d4124',
    // Section titles
    memoriesTitle: 'Moments at home',
    thankYouTitle: 'Thank you for',
    futureTitle: 'My wish for you',
    futureSub: 'Things I want us to do',
    decor: 'photo-corners',
    mount: 'corners',
    fireworkLookId: 'family',
    defaultName: 'Amma',
    defaultSender: 'With all my love',
    thankYouNote:
      'Through every busy week and quiet evening of 2026, home felt warm because of you. Thank you for the steady care, the patience, and all the little check-ins that mean more than I usually say out loud.\n\nI hope this small journal reminds you how deeply you are appreciated.',
    futureItems: [
      'Sit down for slow Sunday meals with phones tucked away',
      'Print more family photos instead of leaving them on our phones',
      'Take one peaceful family getaway together',
      'Make more time for long evening conversations',
    ],
    finalWish:
      'Wishing you gentle mornings, good health, and a deeply happy 2027. Happy New Year!',
  },
};

export const FAMILY_RELATION_OVERRIDES = {
  mum: {
    name: 'Amma',
    eyebrow: 'For Mum',
    thankYouNote:
      'Every warm meal, calm word, and reassuring call in 2026 was because of you, Mum. You quietly carry so much and still make home feel like the safest place in the world.\n\nThank you for everything you do without ever asking for applause.',
    finalWish:
      'May 2027 bring you slower mornings, good health, and endless reasons to smile, Mum.',
  },
  dad: {
    name: 'Acha',
    eyebrow: 'For Dad',
    thankYouNote:
      'Thank you for your quiet strength, your advice that always makes sense a week later, and the dry humour that keeps the whole room smiling.\n\nI am grateful for every steady step you took beside us in 2026.',
    finalWish:
      'Wishing you restful days, good health, and many proud moments in 2027, Dad.',
  },
  sibling: {
    name: 'Neha',
    eyebrow: 'For my sibling',
    thankYouNote:
      'Thanks for surviving another wild year together — keeping my secrets, sharing the best inside jokes, and having my back whenever things actually got serious.',
    finalWish:
      'Cheers to bigger dreams and fewer arguments over phone chargers in 2027!',
  },
  cousin: {
    name: 'Rohan',
    eyebrow: 'For my cousin',
    thankYouNote:
      'Every family gathering, catch-up call, and random message you sent made 2026 feel lighter. You are truly more like a best friend than just a cousin.',
    finalWish:
      'Here is to new adventures and plenty more excuses to catch up in 2027!',
  },
};

export function getJournalSkin(recipientType = 'partner', recipientRelation = '') {
  const base = JOURNAL_SKINS[recipientType] || JOURNAL_SKINS.partner;
  if (recipientType === 'family' && recipientRelation && FAMILY_RELATION_OVERRIDES[recipientRelation]) {
    const ov = FAMILY_RELATION_OVERRIDES[recipientRelation];
    return {
      ...base,
      eyebrow: ov.eyebrow,
      defaultName: ov.name,
      thankYouNote: ov.thankYouNote,
      finalWish: ov.finalWish,
    };
  }
  return {
    ...base,
    eyebrow:
      recipientType === 'friend'
        ? 'For my friend'
        : recipientType === 'family'
          ? 'For family'
          : 'For my love',
  };
}

/**
 * Sample memories covering all 5 moods (Happy, Funny, Proud, Hard, Missing you),
 * including a text-only memory so reviewers see how both photo and note spreads feel.
 */
export const SAMPLE_JOURNAL_MEMORIES = [
  {
    id: 'm1',
    mood: 'happy',
    date: '14 Feb 2026',
    text: 'That golden evening walk where neither of us checked our phones once and stayed out until the streetlights flickered on.',
    photo: YEAR_REWIND_DEMO_PHOTOS[0],
  },
  {
    id: 'm2',
    mood: 'funny',
    date: '09 May 2026',
    text: 'Taking a “quick shortcut” that added 45 minutes, ended in rain, and somehow led us to the best coffee of the entire year.',
    scribble: 'never trusting the map again!',
    photo: YEAR_REWIND_DEMO_PHOTOS[1],
  },
  {
    id: 'm3',
    mood: 'proud',
    date: '22 Aug 2026',
    text: 'The day all those quiet months of late nights and patience finally paid off. I will never forget how brightly you smiled.',
    stampLabel: 'SO PROUD',
    photo: YEAR_REWIND_DEMO_PHOTOS[2],
  },
  {
    id: 'm4',
    mood: 'hard',
    date: 'October 2026',
    text: 'A heavier week than we expected. We did not have all the answers, and we did not pretend it was easy — we just sat with it, one slow day at a time, until the air felt lighter again.',
    photo: null, // Text-only spread to demonstrate calm empty paper
  },
  {
    id: 'm5',
    mood: 'missing',
    date: '18 Nov 2026',
    text: 'Miles apart on an ordinary evening, still looking up at the same quiet sky.',
    photo: YEAR_REWIND_DEMO_PHOTOS[3],
  },
  {
    id: 'm6',
    mood: 'happy',
    date: '31 Dec 2026',
    text: 'One last photograph before the clock turned — keeping every good piece of 2026 right inside these pages.',
    photo: YEAR_REWIND_DEMO_PHOTOS[5],
  },
];

export function buildDemoMemoriesByMode(photoMode = 'sample') {
  if (photoMode === '0') {
    return SAMPLE_JOURNAL_MEMORIES.map((m) => ({ ...m, photo: null }));
  }
  if (photoMode === '1') {
    return SAMPLE_JOURNAL_MEMORIES.map((m, idx) => ({
      ...m,
      photo: idx === 0 ? YEAR_REWIND_DEMO_PHOTOS[0] : null,
    }));
  }
  if (photoMode === '30') {
    const moods = ['happy', 'funny', 'proud', 'hard', 'missing'];
    return Array.from({ length: 30 }, (_, idx) => {
      const mood = moods[idx % moods.length];
      const srcPhoto = YEAR_REWIND_DEMO_PHOTOS[idx % YEAR_REWIND_DEMO_PHOTOS.length];
      return {
        id: `m30-${idx + 1}`,
        mood,
        date: `Day ${(idx % 28) + 1} · 2026`,
        text: `Memory note #${idx + 1}: a small honest moment from 2026 saved inside this journal spread.`,
        scribble: mood === 'funny' ? 'still funny!' : '',
        stampLabel: mood === 'proud' ? 'KEPT' : '',
        photo: {
          ...srcPhoto,
          id: `p30-${idx + 1}`,
          caption: `Moment ${idx + 1}`,
        },
      };
    });
  }
  return SAMPLE_JOURNAL_MEMORIES;
}