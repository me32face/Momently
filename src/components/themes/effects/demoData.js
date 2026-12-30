function makeSampleSvgDataUrl({ bg1, bg2, accent, title, subtitle }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="480" rx="20" fill="url(#g)"/>
    <circle cx="320" cy="185" r="76" fill="${accent}" fill-opacity="0.18"/>
    <circle cx="320" cy="185" r="44" fill="${accent}" fill-opacity="0.28"/>
    <text x="320" y="318" text-anchor="middle" fill="#fbf2ee" font-family="Georgia, serif" font-size="36" font-weight="600">${title}</text>
    <text x="320" y="358" text-anchor="middle" fill="${accent}" font-family="Arial, sans-serif" font-size="18">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * 100% original sample content & SVG illustrations for the replayable theme demo modal.
 */
export function getThemeDemoPayload(theme) {
  const accent = theme?.palette?.accent || '#e898a8';
  const bg = theme?.palette?.bg || '#1c0d12';
  const surface = theme?.palette?.surfaceElevated || '#3a1c26';

  return {
    data: {
      occasion: 'birthday',
      recipientName: 'Maya',
      senderName: 'Rohan',
      headline: 'Every year with you glows brighter',
      message:
        'Thank you for turning ordinary evenings into my favorite memories. From quiet walks to late-night laughs, I am endlessly grateful to celebrate another year of you.',
      finalRevealText:
        'Dinner at our favorite window table tonight at 8. Dress warm — I saved a little surprise.',
    },
    photos: [
      {
        id: 'demo-1',
        previewUrl: makeSampleSvgDataUrl({
          bg1: bg,
          bg2: surface,
          accent,
          title: 'That rainy evening',
          subtitle: 'Two coffees and endless stories',
        }),
        caption: 'The night we forgot our umbrellas and stayed anyway.',
        milestoneDate: 'Sample memory 1',
      },
      {
        id: 'demo-2',
        previewUrl: makeSampleSvgDataUrl({
          bg1: surface,
          bg2: bg,
          accent,
          title: 'Golden hour drive',
          subtitle: 'Windows down, favorite song on',
        }),
        caption: 'Still my favorite view — watching you laugh by the coast.',
        milestoneDate: 'Sample memory 2',
      },
      {
        id: 'demo-3',
        previewUrl: makeSampleSvgDataUrl({
          bg1: bg,
          bg2: '#2d1a24',
          accent,
          title: 'To many more',
          subtitle: 'Here is to this new chapter',
        }),
        caption: 'One more candle, one more wish, and a hundred more adventures.',
        milestoneDate: 'Sample memory 3',
      },
    ],
  };
}
