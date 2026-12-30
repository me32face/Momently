function svgUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

function makeRewindScene(width, height, bg, inner) {
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="${width}" height="${height}" fill="${bg}"/>
      ${inner}
    </svg>`
  );
}

/**
 * 6 original illustrated SVG memory scenes (tall and wide) for the Year Rewind demo.
 */
export const YEAR_REWIND_DEMO_PHOTOS = [
  {
    id: 'yr-1',
    width: 800,
    height: 600,
    milestoneDate: 'Feb 2026',
    caption: 'A quiet winter sunset we almost missed',
    url: makeRewindScene(
      800,
      600,
      '#2a1535',
      `<circle cx="400" cy="300" r="145" fill="#ecc0c9" opacity="0.88"/>
       <circle cx="400" cy="300" r="185" fill="#ecc0c9" opacity="0.22"/>
       <path d="M0 370 Q200 315 400 370 T800 355 L800 600 L0 600 Z" fill="#3f214f"/>
       <path d="M0 445 Q260 390 520 445 T800 430 L800 600 L0 600 Z" fill="#1c1026"/>
       <circle cx="150" cy="110" r="6" fill="#fdf2f4"/>
       <circle cx="660" cy="140" r="8" fill="#fdf2f4"/>`
    ),
  },
  {
    id: 'yr-2',
    width: 600,
    height: 800,
    milestoneDate: 'May 2026',
    caption: 'Rainy afternoon coffee & long talks',
    url: makeRewindScene(
      600,
      800,
      '#1b2447',
      `<rect x="130" y="340" width="260" height="270" rx="28" fill="#f5f8ff"/>
       <path d="M390 390 H445 C490 390 490 500 445 500 H390" stroke="#f5f8ff" stroke-width="20" fill="none"/>
       <rect x="155" y="395" width="210" height="65" rx="14" fill="#38f2d8"/>
       <path d="M220 290 Q200 230 235 190 Q260 160 235 110" stroke="#ff5ca8" stroke-width="14" stroke-linecap="round" fill="none"/>
       <path d="M310 275 Q290 220 325 180 Q350 150 325 100" stroke="#ffe24f" stroke-width="14" stroke-linecap="round" fill="none"/>
       <rect x="90" y="610" width="420" height="28" rx="14" fill="#ffe24f"/>`
    ),
  },
  {
    id: 'yr-3',
    width: 800,
    height: 560,
    milestoneDate: 'Aug 2026',
    caption: 'Festival lights glowing across the courtyard',
    url: makeRewindScene(
      800,
      560,
      '#2c2013',
      `<path d="M0 110 Q400 230 800 100" stroke="#f0c874" stroke-width="6" fill="none"/>
       <circle cx="150" cy="146" r="24" fill="#fae1a8"/>
       <circle cx="310" cy="176" r="26" fill="#f0c874"/>
       <circle cx="490" cy="174" r="26" fill="#fae1a8"/>
       <circle cx="650" cy="142" r="24" fill="#f0c874"/>
       <ellipse cx="400" cy="410" rx="150" ry="42" fill="#f0c874" opacity="0.22"/>
       <path d="M280 390 Q400 450 520 390 Q495 345 400 345 Q305 345 280 390 Z" fill="#e3a64b"/>
       <path d="M400 275 C424 308 422 342 400 348 C378 342 376 308 400 275 Z" fill="#fff0c7"/>`
    ),
  },
  {
    id: 'yr-4',
    width: 600,
    height: 760,
    milestoneDate: 'Oct 2026',
    caption: 'Taking the long scenic drive home',
    url: makeRewindScene(
      600,
      760,
      '#1e1229',
      `<circle cx="300" cy="250" r="115" fill="#d98fa2" opacity="0.4"/>
       <circle cx="300" cy="250" r="76" fill="#ecc0c9"/>
       <path d="M0 440 L210 310 L390 440 L600 330 L600 760 L0 760 Z" fill="#3b224a"/>
       <path d="M180 760 L282 470 L318 470 L420 760 Z" fill="#160a1f"/>
       <line x1="300" y1="500" x2="300" y2="735" stroke="#ecc0c9" stroke-width="10" stroke-dasharray="28 24"/>`
    ),
  },
  {
    id: 'yr-5',
    width: 800,
    height: 600,
    milestoneDate: 'Nov 2026',
    caption: 'That spontaneous late-night cake celebration',
    url: makeRewindScene(
      800,
      600,
      '#131b38',
      `<rect x="200" y="340" width="400" height="140" rx="22" fill="#ff5ca8"/>
       <rect x="255" y="250" width="290" height="100" rx="18" fill="#38f2d8"/>
       <rect x="330" y="170" width="18" height="80" rx="6" fill="#ffe24f"/>
       <rect x="391" y="158" width="18" height="92" rx="6" fill="#ffffff"/>
       <rect x="452" y="170" width="18" height="80" rx="6" fill="#ffe24f"/>
       <circle cx="339" cy="148" r="14" fill="#ffe24f"/>
       <circle cx="400" cy="134" r="15" fill="#ff5ca8"/>
       <circle cx="461" cy="148" r="14" fill="#ffe24f"/>`
    ),
  },
  {
    id: 'yr-6',
    width: 600,
    height: 800,
    milestoneDate: 'Dec 2026',
    caption: 'Counting down to midnight together',
    url: makeRewindScene(
      600,
      800,
      '#18110b',
      `<circle cx="300" cy="340" r="185" fill="none" stroke="#f0c874" stroke-width="14"/>
       <circle cx="300" cy="340" r="150" fill="#2c2013"/>
       <line x1="300" y1="340" x2="300" y2="215" stroke="#fff0c7" stroke-width="14" stroke-linecap="round"/>
       <line x1="300" y1="340" x2="292" y2="235" stroke="#f0c874" stroke-width="10" stroke-linecap="round"/>
       <circle cx="300" cy="340" r="18" fill="#f0c874"/>
       <rect x="170" y="595" width="260" height="44" rx="22" fill="#f0c874"/>`
    ),
  },
];