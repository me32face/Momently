import { OCCASIONS, RECIPIENT_TYPES } from '@/lib/constants';
import { SEED_THEMES } from '@/lib/themes/seeds';

/**
 * Single design list controlling which designs are finished and live across:
 * - /designs (public gallery)
 * - / (home page featured designs)
 * - /create (new page editor)
 * - POST /api/pages (server-side validation for new pages)
 *
 * To launch a new design everywhere automatically:
 * 1. Add its validated theme data to SEED_THEMES (src/lib/themes/seeds/index.js).
 * 2. Set `live: true` below (with optional `demoHref` / `previewAvailable` and `suitsLabel`).
 *
 * Keeping legacy or unfinished designs at `live: false` hides them from new pages
 * while keeping existing saved pages and drafts safe.
 */
const DESIGN_STATUS_BY_SLUG = {
  'blush-love-story': {
    live: true,
    previewAvailable: true,
    demoHref: '/demo/blush-love-story',
    suitsLabel: 'Partners · Birthdays, anniversaries, Valentine’s Day & proposals',
  },
  'party-pop': {
    live: true,
    previewAvailable: true,
    demoHref: '/demo/party-pop',
    suitsLabel: 'Friends · Loud, funny birthdays',
  },
  'year-rewind': {
    live: true,
    previewAvailable: true,
    demoHref: '/demo/year-rewind',
    suitsLabel: 'Partners, friends & family · New Year',
  },
  'her-night': {
    live: true,
    previewAvailable: true,
    demoHref: '/demo/her-night',
    suitsLabel: 'Partners · Quiet, magical birthday',
  },
  'candlelit-obsidian': {
    live: false,
    previewAvailable: true,
    demoHref: null,
  },
  'warm-parchment': {
    live: false,
    previewAvailable: true,
    demoHref: null,
  },
  'rose-romance': {
    live: false,
    previewAvailable: true,
    demoHref: null,
  },
};

function getLabel(list, id) {
  return list.find((item) => item.id === id)?.label || id;
}

export function buildSuitsLabel(design) {
  const recipients = (design.recipientTypes || ['partner']).map((id) =>
    getLabel(RECIPIENT_TYPES, id)
  );
  const occasions = (design.occasions || []).map((id) => getLabel(OCCASIONS, id));

  if (recipients.length > 0 && occasions.length > 0) {
    return `${recipients.join(', ')} · ${occasions.join(', ')}`;
  }
  if (recipients.length > 0) return recipients.join(', ');
  return occasions.join(', ');
}

export const DESIGN_CATALOG = SEED_THEMES.map((theme) => {
  const meta = DESIGN_STATUS_BY_SLUG[theme.slug] || {};
  return {
    ...theme,
    live: Boolean(meta.live),
    previewAvailable: Boolean(meta.previewAvailable),
    demoHref: meta.demoHref || null,
    suitsLabel: meta.suitsLabel || buildSuitsLabel(theme),
  };
});

export const LIVE_DESIGNS = DESIGN_CATALOG.filter((design) => design.live);

export const LIVE_DESIGN_SLUGS = LIVE_DESIGNS.map((design) => design.slug);

export const LIVE_TEMPLATE_IDS = Array.from(
  new Set(LIVE_DESIGNS.map((design) => design.templateId))
);

export function getLiveDesignBySlug(slug) {
  if (!slug) return null;
  return LIVE_DESIGNS.find((design) => design.slug === slug) || null;
}

export function getOccasionsForDesigns(designs = LIVE_DESIGNS) {
  return OCCASIONS.filter((occasion) =>
    designs.some((design) => (design.occasions || []).includes(occasion.id))
  );
}

export function getRecipientsForDesigns(designs = LIVE_DESIGNS) {
  return RECIPIENT_TYPES.filter((person) =>
    designs.some((design) => (design.recipientTypes || ['partner']).includes(person.id))
  );
}