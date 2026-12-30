import { validateThemeData } from '@/lib/themes/schema';
import { candlelitObsidian } from '@/lib/themes/seeds/candlelit-obsidian';
import { warmParchment } from '@/lib/themes/seeds/warm-parchment';
import { roseRomance } from '@/lib/themes/seeds/rose-romance';
import { blushLoveStory } from '@/lib/themes/seeds/blush-love-story';

export const SEED_THEMES = [
  candlelitObsidian,
  warmParchment,
  roseRomance,
  blushLoveStory,
].map((theme) => validateThemeData(theme));
