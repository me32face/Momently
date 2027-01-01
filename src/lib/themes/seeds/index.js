import { validateThemeData } from '@/lib/themes/schema';
import { candlelitObsidian } from '@/lib/themes/seeds/candlelit-obsidian';
import { warmParchment } from '@/lib/themes/seeds/warm-parchment';
import { roseRomance } from '@/lib/themes/seeds/rose-romance';
import { blushLoveStory } from '@/lib/themes/seeds/blush-love-story';
import { partyPop } from '@/lib/themes/seeds/party-pop';
import { yearRewind } from '@/lib/themes/seeds/year-rewind';
import { herNight } from '@/lib/themes/seeds/her-night';

export const SEED_THEMES = [
  candlelitObsidian,
  warmParchment,
  roseRomance,
  blushLoveStory,
  partyPop,
  yearRewind,
  herNight,
].map((theme) => validateThemeData(theme));
