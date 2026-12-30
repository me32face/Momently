function svgUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

function makeScene(width, height, bg, inner) {
  return svgUri(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <rect width="${width}" height="${height}" fill="${bg}"/>
      ${inner}
    </svg>`
  );
}

/**
 * 14 original illustrated SVG photos (mix of tall and wide) for the standalone Party Pop demo.
 * Zero external assets, zero emoji, zero copyrighted art.
 */
const DEMO_PHOTOS = [
  {
    id: 'pp-1',
    width: 800,
    height: 600,
    caption: 'The sunset detour that took 3 hours',
    url: makeScene(
      800,
      600,
      '#FFC23C',
      `<circle cx="400" cy="310" r="145" fill="#FF6B57" stroke="#251B2E" stroke-width="10"/>
       <path d="M0 370 Q200 310 400 370 T800 360 L800 600 L0 600 Z" fill="#1FB5A8" stroke="#251B2E" stroke-width="10"/>
       <path d="M0 445 Q240 400 460 455 T800 435 L800 600 L0 600 Z" fill="#251B2E"/>
       <path d="M290 520 L380 420 L420 420 L510 520" stroke="#FFC23C" stroke-width="12" stroke-linecap="round" fill="none"/>
       <line x1="400" y1="440" x2="400" y2="520" stroke="#FFF6E9" stroke-width="8" stroke-dasharray="18 16"/>`
    ),
  },
  {
    id: 'pp-2',
    width: 600,
    height: 800,
    caption: '2 AM chai emergency meeting',
    url: makeScene(
      600,
      800,
      '#1FB5A8',
      `<rect x="110" y="340" width="290" height="290" rx="28" fill="#FFF6E9" stroke="#251B2E" stroke-width="12"/>
       <path d="M400 390 H460 C510 390 510 520 460 520 H400" fill="none" stroke="#251B2E" stroke-width="16" stroke-linejoin="round"/>
       <rect x="135" y="395" width="240" height="80" rx="14" fill="#FF6B57"/>
       <path d="M200 290 Q175 230 215 190 Q240 165 215 120" stroke="#FFF6E9" stroke-width="14" stroke-linecap="round" fill="none"/>
       <path d="M300 280 Q275 220 315 180 Q340 155 315 110" stroke="#FFC23C" stroke-width="14" stroke-linecap="round" fill="none"/>
       <rect x="70" y="630" width="460" height="36" rx="18" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>`
    ),
  },
  {
    id: 'pp-3',
    width: 600,
    height: 760,
    caption: 'Karaoke legend (in your own mind)',
    url: makeScene(
      600,
      760,
      '#FFC9D6',
      `<circle cx="300" cy="240" r="108" fill="#1FB5A8" stroke="#251B2E" stroke-width="12"/>
       <line x1="210" y1="215" x2="390" y2="215" stroke="#251B2E" stroke-width="8"/>
       <line x1="200" y1="255" x2="400" y2="255" stroke="#251B2E" stroke-width="8"/>
       <polygon points="245,335 355,335 330,610 270,610" fill="#251B2E"/>
       <rect x="275" y="390" width="50" height="80" rx="14" fill="#FFC23C" stroke="#251B2E" stroke-width="8"/>
       <path d="M120 130 L165 170 M480 120 L435 165 M105 320 L160 310 M495 315 L440 305" stroke="#FF6B57" stroke-width="14" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'pp-4',
    width: 820,
    height: 580,
    caption: 'First bowling strike in 4 years',
    url: makeScene(
      820,
      580,
      '#FFF6E9',
      `<rect x="0" y="350" width="820" height="230" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>
       <circle cx="240" cy="360" r="95" fill="#FF6B57" stroke="#251B2E" stroke-width="12"/>
       <circle cx="215" cy="325" r="12" fill="#251B2E"/>
       <circle cx="255" cy="318" r="12" fill="#251B2E"/>
       <circle cx="240" cy="355" r="12" fill="#251B2E"/>
       <path d="M510 385 C500 260 520 225 545 180 C560 150 580 150 595 180 C620 225 640 260 630 385 Z" fill="#FFF6E9" stroke="#251B2E" stroke-width="12"/>
       <rect x="536" y="232" width="68" height="20" fill="#1FB5A8"/>
       <path d="M655 150 L735 90 M685 215 L765 200" stroke="#1FB5A8" stroke-width="12" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'pp-5',
    width: 800,
    height: 600,
    caption: 'Pizza tax strictly enforced',
    url: makeScene(
      800,
      600,
      '#FF6B57',
      `<polygon points="400,85 690,505 110,505" fill="#FFC23C" stroke="#251B2E" stroke-width="14" stroke-linejoin="round"/>
       <path d="M110 475 Q400 420 690 475 L690 525 Q400 470 110 525 Z" fill="#FFF6E9" stroke="#251B2E" stroke-width="12"/>
       <circle cx="395" cy="245" r="36" fill="#FF6B57" stroke="#251B2E" stroke-width="9"/>
       <circle cx="305" cy="380" r="40" fill="#FF6B57" stroke="#251B2E" stroke-width="9"/>
       <circle cx="495" cy="390" r="38" fill="#FF6B57" stroke="#251B2E" stroke-width="9"/>
       <rect x="425" y="305" width="38" height="16" rx="8" fill="#1FB5A8" stroke="#251B2E" stroke-width="6" transform="rotate(-24 444 313)"/>`
    ),
  },
  {
    id: 'pp-6',
    width: 600,
    height: 800,
    caption: 'Monsoon sprint, zero umbrellas saved',
    url: makeScene(
      600,
      800,
      '#251B2E',
      `<path d="M80 390 C100 185, 500 185, 520 390 Z" fill="#FF6B57" stroke="#FFF6E9" stroke-width="12"/>
       <path d="M190 390 C220 265, 380 265, 410 390" fill="#FFC23C" stroke="#FFF6E9" stroke-width="10"/>
       <path d="M300 390 V620 C300 668 235 668 235 620" stroke="#FFF6E9" stroke-width="16" stroke-linecap="round" fill="none"/>
       <line x1="120" y1="90" x2="90" y2="175" stroke="#1FB5A8" stroke-width="10" stroke-linecap="round"/>
       <line x1="280" y1="55" x2="250" y2="140" stroke="#1FB5A8" stroke-width="10" stroke-linecap="round"/>
       <line x1="470" y1="100" x2="440" y2="185" stroke="#1FB5A8" stroke-width="10" stroke-linecap="round"/>
       <line x1="130" y1="510" x2="100" y2="595" stroke="#FFC9D6" stroke-width="10" stroke-linecap="round"/>
       <line x1="460" y1="520" x2="430" y2="605" stroke="#FFC9D6" stroke-width="10" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'pp-7',
    width: 840,
    height: 560,
    caption: 'Gully cricket finals (controversial out)',
    url: makeScene(
      840,
      560,
      '#1FB5A8',
      `<rect x="195" y="135" width="38" height="325" rx="10" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>
       <rect x="265" y="135" width="38" height="325" rx="10" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>
       <rect x="335" y="135" width="38" height="325" rx="10" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>
       <rect x="188" y="112" width="102" height="24" rx="10" fill="#FFF6E9" stroke="#251B2E" stroke-width="8"/>
       <rect x="292" y="92" width="102" height="24" rx="10" fill="#FFF6E9" stroke="#251B2E" stroke-width="8" transform="rotate(-18 343 104)"/>
       <circle cx="585" cy="250" r="76" fill="#FF6B57" stroke="#251B2E" stroke-width="12"/>
       <path d="M525 215 Q585 265 645 215" stroke="#FFF6E9" stroke-width="10" stroke-dasharray="14 12" fill="none"/>`
    ),
  },
  {
    id: 'pp-8',
    width: 600,
    height: 800,
    caption: 'Rooftop fairy lights & bad advice',
    url: makeScene(
      600,
      800,
      '#251B2E',
      `<path d="M0 155 Q300 280 600 135" stroke="#FFF6E9" stroke-width="8" fill="none"/>
       <circle cx="110" cy="198" r="24" fill="#FFC23C"/>
       <circle cx="235" cy="218" r="26" fill="#FF6B57"/>
       <circle cx="365" cy="212" r="24" fill="#1FB5A8"/>
       <circle cx="490" cy="176" r="26" fill="#FFC9D6"/>
       <rect x="0" y="540" width="600" height="260" fill="#1FB5A8" stroke="#FFF6E9" stroke-width="10"/>
       <rect x="85" y="425" width="130" height="190" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>
       <rect x="330" y="385" width="175" height="230" fill="#FF6B57" stroke="#251B2E" stroke-width="10"/>
       <circle cx="150" cy="490" r="20" fill="#FFF6E9"/>
       <circle cx="418" cy="465" r="22" fill="#FFF6E9"/>`
    ),
  },
  {
    id: 'pp-9',
    width: 600,
    height: 760,
    caption: 'Iced coffee number four',
    url: makeScene(
      600,
      760,
      '#FFC23C',
      `<polygon points="180,210 420,210 385,610 215,610" fill="#FFF6E9" stroke="#251B2E" stroke-width="12" stroke-linejoin="round"/>
       <polygon points="196,315 404,315 380,595 220,595" fill="#FF6B57"/>
       <rect x="235" y="355" width="62" height="62" rx="10" fill="#FFF6E9" stroke="#251B2E" stroke-width="8" transform="rotate(-12 266 386)"/>
       <rect x="305" y="435" width="62" height="62" rx="10" fill="#FFF6E9" stroke="#251B2E" stroke-width="8" transform="rotate(14 336 466)"/>
       <line x1="340" y1="80" x2="290" y2="330" stroke="#1FB5A8" stroke-width="24" stroke-linecap="round"/>
       <line x1="340" y1="80" x2="290" y2="330" stroke="#251B2E" stroke-width="6" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'pp-10',
    width: 800,
    height: 600,
    caption: 'Beach day (sand still in shoes)',
    url: makeScene(
      800,
      600,
      '#FFC9D6',
      `<rect x="0" y="330" width="800" height="270" fill="#1FB5A8" stroke="#251B2E" stroke-width="10"/>
       <path d="M0 440 Q200 400 400 440 T800 430 L800 600 L0 600 Z" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>
       <circle cx="620" cy="145" r="72" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>
       <ellipse cx="290" cy="485" rx="54" ry="82" fill="#FF6B57" stroke="#251B2E" stroke-width="10" transform="rotate(-22 290 485)"/>
       <ellipse cx="430" cy="500" rx="54" ry="82" fill="#FFF6E9" stroke="#251B2E" stroke-width="10" transform="rotate(18 430 500)"/>`
    ),
  },
  {
    id: 'pp-11',
    width: 820,
    height: 580,
    caption: 'The legendary masala dosa run',
    url: makeScene(
      820,
      580,
      '#FFF6E9',
      `<ellipse cx="410" cy="360" rx="300" ry="120" fill="#1FB5A8" stroke="#251B2E" stroke-width="12"/>
       <polygon points="150,350 660,210 660,365" fill="#FFC23C" stroke="#251B2E" stroke-width="12" stroke-linejoin="round"/>
       <circle cx="265" cy="410" r="38" fill="#FFF6E9" stroke="#251B2E" stroke-width="9"/>
       <circle cx="385" cy="422" r="38" fill="#FF6B57" stroke="#251B2E" stroke-width="9"/>
       <circle cx="505" cy="410" r="38" fill="#FFC9D6" stroke="#251B2E" stroke-width="9"/>`
    ),
  },
  {
    id: 'pp-12',
    width: 600,
    height: 800,
    caption: 'Helmet hair Hall of Fame',
    url: makeScene(
      600,
      800,
      '#FF6B57',
      `<path d="M120 420 C120 215, 480 215, 480 420 L480 510 L120 510 Z" fill="#1FB5A8" stroke="#251B2E" stroke-width="14" stroke-linejoin="round"/>
       <path d="M225 320 H470 V445 H225 C190 445 190 320 225 320 Z" fill="#251B2E"/>
       <path d="M250 350 H410" stroke="#FFC23C" stroke-width="14" stroke-linecap="round"/>
       <rect x="200" y="510" width="200" height="44" rx="22" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>
       <path d="M190 190 L260 250 M410 185 L340 245" stroke="#FFF6E9" stroke-width="16" stroke-linecap="round"/>`
    ),
  },
  {
    id: 'pp-13',
    width: 600,
    height: 800,
    caption: 'Four poses, zero coordination',
    url: makeScene(
      600,
      800,
      '#1FB5A8',
      `<rect x="130" y="70" width="340" height="660" rx="20" fill="#FFF6E9" stroke="#251B2E" stroke-width="14"/>
       <rect x="165" y="108" width="270" height="170" rx="10" fill="#FF6B57" stroke="#251B2E" stroke-width="10"/>
       <rect x="165" y="308" width="270" height="170" rx="10" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>
       <rect x="165" y="508" width="270" height="170" rx="10" fill="#FFC9D6" stroke="#251B2E" stroke-width="10"/>
       <circle cx="300" cy="193" r="46" fill="#FFF6E9" stroke="#251B2E" stroke-width="9"/>
       <circle cx="245" cy="393" r="40" fill="#1FB5A8" stroke="#251B2E" stroke-width="9"/>
       <circle cx="355" cy="393" r="40" fill="#FF6B57" stroke="#251B2E" stroke-width="9"/>
       <polygon points="300,535 345,635 255,635" fill="#251B2E"/>`
    ),
  },
  {
    id: 'pp-14',
    width: 800,
    height: 600,
    caption: 'Official trophy of pure chaos',
    url: makeScene(
      800,
      600,
      '#FFC23C',
      `<path d="M265 120 H535 V260 C535 345 475 390 400 390 C325 390 265 345 265 260 Z" fill="#FF6B57" stroke="#251B2E" stroke-width="14"/>
       <path d="M265 160 H195 C195 260 230 290 275 290" fill="none" stroke="#251B2E" stroke-width="14"/>
       <path d="M535 160 H605 C605 260 570 290 525 290" fill="none" stroke="#251B2E" stroke-width="14"/>
       <rect x="368" y="390" width="64" height="80" fill="#1FB5A8" stroke="#251B2E" stroke-width="12"/>
       <rect x="290" y="468" width="220" height="58" rx="14" fill="#FFF6E9" stroke="#251B2E" stroke-width="12"/>
       <circle cx="400" cy="240" r="36" fill="#FFC23C" stroke="#251B2E" stroke-width="10"/>`
    ),
  },
];

export const partyPopDemoData = {
  recipientName: 'Arjun',
  senderName: 'Your favourite idiot',
  headline: 'Certified snack thief & part-time philosopher',
  message:
    "Happy birthday, you absolute menace!\n\nSomehow we survived another year of your terrible directions, spontaneous 2 AM food quests, and confident answers to questions nobody asked. Honestly, life would be way too quiet and sensible without you around.\n\nThank you for always showing up, laughing at the worst possible moments, and making ordinary days feel like a mini chaos festival. Here's to bigger wins, shorter traffic lights, and finally finding a bowling ball that actually listens to you.",
  finalRevealText: 'First round of dosas and iced coffee is officially on me this weekend!',
  photos: DEMO_PHOTOS,
};