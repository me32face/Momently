export const HER_NIGHT_BASE_PHOTOS = [
  {
    id: 'hn-1',
    url: '/assets/her-night/pink-sunset-couple.jpg',
    width: 960,
    height: 640,
    caption: 'Watching the whole sky turn pink beside you.',
  },
  {
    id: 'hn-2',
    url: '/assets/her-night/lovers-hands.jpg',
    width: 960,
    height: 640,
    caption: 'The easiest place in the world is holding your hand.',
  },
  {
    id: 'hn-3',
    url: '/assets/her-night/rose-bouquet.jpg',
    width: 960,
    height: 641,
    caption: 'Still saving every flower that reminds me of you.',
  },
  {
    id: 'hn-4',
    url: '/assets/her-night/birthday-candles.jpg',
    width: 960,
    height: 640,
    caption: 'Make a wish before the last candle fades.',
  },
  {
    id: 'hn-5',
    url: '/assets/her-night/polaroid-hand.jpg',
    width: 960,
    height: 540,
    caption: 'Keeping the quiet days close like printed film.',
  },
  {
    id: 'hn-6',
    url: '/assets/her-night/two-at-sunset.jpg',
    width: 960,
    height: 540,
    caption: 'Just us two and the calmest horizon.',
  },
  {
    id: 'hn-7',
    url: '/assets/newyear/demo-coffee.jpg',
    width: 1200,
    height: 800,
    caption: 'Two warm cups and nowhere else to rush.',
  },
  {
    id: 'hn-8',
    url: '/assets/her-night/dinner-roses.jpg',
    width: 960,
    height: 640,
    caption: 'Our favourite table set for a long evening.',
  },
  {
    id: 'hn-9',
    url: '/assets/newyear/sparkler.jpg',
    width: 1200,
    height: 800,
    caption: 'Every tiny spark felt brighter next to you.',
  },
  {
    id: 'hn-10',
    url: '/assets/her-night/romantic-bouquet.jpg',
    width: 960,
    height: 720,
    caption: 'A soft bunch of blooms just because it was Tuesday.',
  },
  {
    id: 'hn-11',
    url: '/assets/her-night/city-lights.jpg',
    width: 900,
    height: 600,
    caption: 'Late walks where the river glowed violet.',
  },
];

// Additional portrait memory photo included in the 30-photo mode for natural variety
const EXTRA_PORTRAIT_PHOTO = {
  id: 'hn-extra-leaves',
  url: '/assets/her-night/leaves.jpg',
  width: 600,
  height: 900,
  caption: 'Golden leaves swirling past on our afternoon walk.',
};

export const HER_NIGHT_DEMO_DATA = {
  recipientName: 'Meera',
  nickname: 'My love',
  senderName: 'Akshay',
  note: [
    'Every year feels a little softer with you in it.',
    'Thank you for the quiet mornings, the unexpected laughs,',
    'and the way you make ordinary evenings feel like home.',
    'I still remember the first time you smiled across the table',
    'and somehow the whole room grew quieter around us.',
    'Tonight, I just wanted to slow the whole sky down for you.',
  ].join('\n'),
  heartsMessage:
    'You caught every little piece of my heart — just like you did from the very first week.',
  firstPhoto: {
    id: 'hn-first',
    url: '/assets/her-night/sunset-couple.jpg',
    width: 960,
    height: 1440,
    caption: 'The golden evening I knew I never wanted to rush home.',
  },
  photos: HER_NIGHT_BASE_PHOTOS,
  reasons: [
    'The way your eyes light up over tiny details.',
    'Your calm voice on my loudest days.',
    'How gently you care for everyone you love.',
    'That laugh I still look forward to every evening.',
    'Simply how safe it feels to be myself with you.',
  ],
  promises: [
    'One slow weekend trip with no alarms.',
    'More sunset drives and late-night coffee.',
    'Never letting the little moments pass unnoticed.',
  ],
  finalLine: 'Happy Birthday, my love.',
  // Keep null so no music button renders until a licensed track is supplied.
  audioSrc: null,
};

export function buildHerNightDemoPhotos(mode = '12') {
  if (mode === '0') return { firstPhoto: null, photos: [] };
  if (mode === '5') {
    return {
      firstPhoto: HER_NIGHT_DEMO_DATA.firstPhoto,
      photos: HER_NIGHT_BASE_PHOTOS.slice(0, 4),
    };
  }
  if (mode === '30') {
    const pool = [...HER_NIGHT_BASE_PHOTOS, EXTRA_PORTRAIT_PHOTO];
    const photos = Array.from({ length: 29 }, (_, idx) => {
      const base = pool[idx % pool.length];
      return {
        ...base,
        id: `hn30-${idx + 1}`,
        caption: `Memory ${idx + 1}: ${base.caption}`,
      };
    });
    return {
      firstPhoto: HER_NIGHT_DEMO_DATA.firstPhoto,
      photos,
    };
  }
  return {
    firstPhoto: HER_NIGHT_DEMO_DATA.firstPhoto,
    photos: HER_NIGHT_BASE_PHOTOS,
  };
}
