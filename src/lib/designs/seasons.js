/**
 * Date-driven seasonal banner list for the home page.
 * Months and days are 1-indexed (local calendar date).
 * Only occasions that have at least one live design in LIVE_DESIGNS will be shown;
 * otherwise the banner falls back to the general birthday message.
 */
export const SEASONAL_EVENTS = [
  {
    id: 'valentines-day',
    occasionId: 'valentines_day',
    startMonth: 1,
    startDay: 15,
    endMonth: 2,
    endDay: 14,
    eyebrow: "Valentine's Day is coming",
    title: 'Send them a love story they can keep.',
    description:
      'Turn your favourite moments and little reasons into a private scrapbook link before February 14.',
    ctaLabel: "Create a Valentine's page",
    tintBg: '#f9e9ec',
    tintBorder: '#e8c4cc',
    tintAccent: '#9b3048',
  },
  {
    id: 'vishu',
    occasionId: 'vishu',
    startMonth: 4,
    startDay: 1,
    endMonth: 4,
    endDay: 15,
    eyebrow: 'Vishu season',
    title: 'Share a warm Vishu memory with family.',
    description:
      'Gather blessings, photographs, and a heartfelt note in one private link.',
    ctaLabel: 'Create a Vishu page',
    tintBg: '#fbf4de',
    tintBorder: '#e6d39c',
    tintAccent: '#8a6214',
  },
  {
    id: 'onam',
    occasionId: 'onam',
    startMonth: 8,
    startDay: 20,
    endMonth: 9,
    endDay: 15,
    eyebrow: 'Onam season',
    title: 'Send home a story they will smile at.',
    description:
      'Wrap favourite family photos and warm wishes behind a simple passcode.',
    ctaLabel: 'Create an Onam page',
    tintBg: '#f8f2df',
    tintBorder: '#e3d19a',
    tintAccent: '#8a6214',
  },
  {
    id: 'christmas',
    occasionId: 'christmas',
    startMonth: 12,
    startDay: 1,
    endMonth: 12,
    endDay: 26,
    eyebrow: 'Christmas season',
    title: 'A quiet gift they can open from anywhere.',
    description:
      'Send a personal year-in-review with photos, a note, and a final surprise reveal.',
    ctaLabel: 'Create a Christmas page',
    tintBg: '#f3ece7',
    tintBorder: '#dcc9be',
    tintAccent: '#8f4734',
  },
  {
    id: 'new-year',
    occasionId: 'new_year',
    startMonth: 12,
    startDay: 27,
    endMonth: 1,
    endDay: 5,
    eyebrow: 'New Year countdown',
    title: 'Wrap up 2026 in a Year Rewind.',
    description:
      'Collect your favourite photos, thank-you notes, and fireworks into 2027 — ready to unlock at midnight.',
    ctaLabel: 'Create a New Year page',
    tintBg: '#f0e7f1',
    tintBorder: '#d7c3da',
    tintAccent: '#6b3769',
  },
];

export const DEFAULT_SEASONAL_BANNER = {
  id: 'birthday-default',
  occasionId: 'birthday',
  eyebrow: 'Ready when you are',
  title: 'Make someone’s next birthday feel unforgettable.',
  description:
    'Pick a design made for your partner or best friend, add your photos, and share one private link.',
  ctaLabel: 'Create a birthday surprise',
  tintBg: '#f2e9df',
  tintBorder: '#dfcfbd',
  tintAccent: '#8f4734',
};

function isWithinDateWindow(date, event) {
  const mmdd = (date.getMonth() + 1) * 100 + date.getDate();
  const start = event.startMonth * 100 + event.startDay;
  const end = event.endMonth * 100 + event.endDay;

  if (start <= end) {
    return mmdd >= start && mmdd <= end;
  }
  // Handles windows crossing New Year (e.g. Dec 20 – Jan 5)
  return mmdd >= start || mmdd <= end;
}

/**
 * Returns the active seasonal banner ONLY if its occasion has a live design.
 * Otherwise falls back to the general birthday banner.
 */
export function getActiveSeasonalBanner(liveDesigns = [], date = new Date()) {
  const liveOccasions = new Set();
  for (const design of liveDesigns) {
    for (const occasionId of design.occasions || []) {
      liveOccasions.add(occasionId);
    }
  }

  const matched = SEASONAL_EVENTS.find(
    (event) => isWithinDateWindow(date, event) && liveOccasions.has(event.occasionId)
  );

  if (matched) return matched;

  if (liveOccasions.has(DEFAULT_SEASONAL_BANNER.occasionId)) {
    return DEFAULT_SEASONAL_BANNER;
  }

  return {
    ...DEFAULT_SEASONAL_BANNER,
    occasionId: Array.from(liveOccasions)[0] || 'birthday',
  };
}