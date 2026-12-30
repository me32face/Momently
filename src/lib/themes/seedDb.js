import { connectDB } from '@/lib/db';
import { Theme } from '@/models/Theme';
import { SEED_THEMES } from '@/lib/themes/seeds';

/**
 * Idempotently seeds the initial approved themes (1 per built template).
 * Existing admin edits/status changes on already-seeded themes are preserved.
 */
export async function ensureSeedThemes() {
  await connectDB();

  const operations = SEED_THEMES.map((theme) => ({
    updateOne: {
      filter: { slug: theme.slug },
      update: { $setOnInsert: theme },
      upsert: true,
    },
  }));

  if (operations.length > 0) {
    await Theme.bulkWrite(operations);
  }
}
