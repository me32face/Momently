/**
 * Suggested, editable wording for Year Rewind by recipient type and optional family relation.
 * Creators can apply these suggestions with one tap and freely edit every line.
 */
export function getYearRewindSuggestions(recipientType = 'partner', recipientRelation = '') {
  if (recipientType === 'friend') {
    return {
      headline: 'Thanks for making 2026 completely unforgettable',
      message:
        'Another year of terrible plans that turned into our best stories, late-night laughs, and showing up when it mattered most.\n\nHere is to a louder, brighter, happier 2027 together. Keep being exactly who you are.',
      finalRevealText: 'First coffee and celebration of 2027 is on me.',
      reasons: [
        'Turning ordinary weekdays into instant memories.',
        'Always answering when I need honest advice or a laugh.',
        'Making every group photo ten times funnier.',
      ],
    };
  }

  if (recipientType === 'family') {
    if (recipientRelation === 'mum') {
      return {
        headline: 'Thank you for holding our whole year together, Mum',
        message:
          'Every calm morning, warm meal, and reassuring voice in 2026 was because of you. You quietly carry so much and still make everyone feel deeply loved.\n\nWishing you a peaceful, healthy, joy-filled 2027 — you deserve the very best of it.',
        finalRevealText: 'May 2027 bring you slower mornings and endless reasons to smile.',
        reasons: [
          'Always checking if I ate and slept properly.',
          'Your patience and warmth on the hardest days.',
          'Making home feel like the safest place in the world.',
        ],
      };
    }
    if (recipientRelation === 'dad') {
      return {
        headline: 'Grateful for every steady step beside you in 2026, Dad',
        message:
          'Thank you for your quiet strength, your advice that always makes sense later, and every laugh we shared this year.\n\nHere is to good health, easy journeys, and many proud moments together in 2027.',
        finalRevealText: 'Wishing you a restful, bright, and happy 2027, Dad.',
        reasons: [
          'Always knowing how to fix whatever goes wrong.',
          'Your dry humour that catches everyone off guard.',
          'Backing me up without ever needing a speech.',
        ],
      };
    }
    if (recipientRelation === 'sibling') {
      return {
        headline: 'Survived another wild year together — happy 2027!',
        message:
          'Thanks for being my lifelong partner in chaos, secret keeper, and the only person who truly gets our family jokes.\n\nHere is to bigger dreams, fewer arguments over chargers, and an amazing 2027.',
        finalRevealText: 'Cheers to 2027 — still grateful I am stuck with you.',
        reasons: [
          'Always knowing exactly how to make me laugh.',
          'Having my back when things get serious.',
          'Sharing the best (and weirdest) family memories.',
        ],
      };
    }
    if (recipientRelation === 'cousin') {
      return {
        headline: 'Best cousin energy all through 2026',
        message:
          'Every family gathering, catch-up call, and random meme you sent made 2026 so much brighter.\n\nWishing you new adventures, big wins, and plenty of excuses for us to hang out in 2027.',
        finalRevealText: 'Let us make even more memories together in 2027.',
        reasons: [
          'Making every family event ten times more fun.',
          'Being more like a best friend than just a cousin.',
          'All the inside jokes nobody else understands.',
        ],
      };
    }

    return {
      headline: 'Warmest thanks for everything in 2026',
      message:
        'Through every busy week and every quiet celebration, having family like you made 2026 truly meaningful.\n\nMay 2027 fill our home with good health, warm gatherings, and gentle days.',
      finalRevealText: 'Wishing our whole heart a bright and peaceful 2027.',
      reasons: [
        'Being there through every high and low.',
        'All the meals, stories, and laughter we shared.',
        'The comfort of knowing I always have you.',
      ],
    };
  }

  // Partner (default)
  return {
    headline: 'My favourite chapter of 2026 was you',
    message:
      'Looking back on 2026, my favourite memories all have one thing in common: sharing them with you. Thank you for the quiet mornings, the long talks, and the way you make ordinary days glow.\n\nI cannot wait to step into 2027 with your hand in mine.',
    finalRevealText: 'Happy 2027, my love — here is to every sunrise still ahead of us.',
    reasons: [
      'Making even the busiest weeks feel soft and steady.',
      'Your laugh — still the best sound of my entire year.',
      'Every tiny kindness you do without expecting credit.',
    ],
  };
}

/**
 * Returns local `datetime-local` string for the upcoming 12:00 AM on January 1.
 * Example: on Dec 30, 2026 -> "2027-01-01T00:00".
 */
export function getNextNewYearLocalInput(now = new Date()) {
  const nextYear = now.getFullYear() + 1;
  return `${nextYear}-01-01T00:00`;
}

export function getRelationEyebrow(recipientType, recipientRelation) {
  if (recipientType === 'family') {
    if (recipientRelation === 'mum') return 'For Mum';
    if (recipientRelation === 'dad') return 'For Dad';
    if (recipientRelation === 'sibling') return 'For my sibling';
    if (recipientRelation === 'cousin') return 'For my cousin';
    return 'For family';
  }
  if (recipientType === 'friend') return 'For my friend';
  return 'For my love';
}