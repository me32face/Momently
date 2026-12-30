'use client';

import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Play, Sparkles } from 'lucide-react';
import { getThemeStyle } from '@/lib/themes/applyTheme';
import { resolveThemeExperience } from '@/lib/themes/schema';
import { usePageVisible } from '@/components/themes/effects/usePageVisible';
import { ThemeDemoModal } from '@/components/themes/ThemeDemoModal';

/**
 * Theme picker with:
 * - Suggestions ranked by occasion AND "Who is it for?" (recipientType).
 * - Lightweight animated mini-preview on each card (pauses when tab hidden / reduced motion).
 * - Replayable "Try demo" modal with sample birthday content.
 */
export function ThemePicker({
  themes = [],
  selectedSlug,
  occasion,
  recipientType,
  onSelect,
}) {
  const shouldReduceMotion = useReducedMotion();
  const isVisible = usePageVisible();
  const [demoTheme, setDemoTheme] = useState(null);

  const rankedThemes = useMemo(() => {
    return [...themes]
      .map((theme) => {
        const matchesOccasion = (theme.occasions || []).includes(occasion);
        const matchesPerson = (theme.recipientTypes || ['partner']).includes(recipientType);
        const score = (matchesOccasion ? 2 : 0) + (matchesPerson ? 2 : 0);
        return { theme, score, isSuggested: matchesOccasion && matchesPerson };
      })
      .sort((a, b) => b.score - a.score || a.theme.name.localeCompare(b.theme.name));
  }, [occasion, recipientType, themes]);

  if (rankedThemes.length === 0) {
    return (
      <p className="mt-3 text-xs text-[var(--muted)]">
        No theme is ready for this template yet.
      </p>
    );
  }

  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[var(--muted)]">Pick a theme</p>
        <p className="text-[11px] text-[var(--muted)]">Tap “Try demo” to preview first</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {rankedThemes.map(({ theme, isSuggested }) => {
          const active = selectedSlug === theme.slug;
          const themeVars = getThemeStyle(theme);
          const exp = resolveThemeExperience(theme);
          const shouldAnimate = isVisible && !shouldReduceMotion;

          return (
            <div
              key={theme.slug}
              className={`overflow-hidden rounded-2xl border transition-colors ${
                active
                  ? 'border-[var(--accent)] ring-1 ring-[var(--accent)]/40'
                  : 'border-[var(--border)] bg-[var(--bg)]'
              }`}
            >
              {/* Animated mini-preview */}
              <button
                type="button"
                onClick={() => onSelect(theme.slug)}
                className="relative flex h-28 w-full flex-col justify-between overflow-hidden p-3.5 text-left"
                style={{
                  ...themeVars,
                  backgroundColor: 'var(--theme-bg)',
                  backgroundImage: 'var(--theme-bg-layer)',
                  color: 'var(--theme-text)',
                }}
              >
                {/* Subtle animated accent preview */}
                {exp.backgroundEffect === 'floating-petals' && shouldAnimate ? (
                  <>
                    <motion.span
                      aria-hidden="true"
                      animate={{ y: [-10, 120], rotate: [0, 70], opacity: [0, 0.85, 0] }}
                      transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
                      className="pointer-events-none absolute right-4 top-0 h-3 w-2.5 rounded-full"
                      style={{ backgroundColor: 'var(--theme-accent)' }}
                    />
                    <motion.span
                      aria-hidden="true"
                      animate={{ y: [-10, 120], rotate: [0, -60], opacity: [0, 0.65, 0] }}
                      transition={{ duration: 5.5, delay: 1.6, repeat: Infinity, ease: 'linear' }}
                      className="pointer-events-none absolute right-10 top-0 h-2.5 w-2 rounded-full"
                      style={{ backgroundColor: 'var(--theme-accent)' }}
                    />
                  </>
                ) : shouldAnimate ? (
                  <motion.span
                    aria-hidden="true"
                    animate={{ opacity: [0.3, 0.65, 0.3], scale: [0.95, 1.08, 0.95] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full blur-xl"
                    style={{ backgroundColor: 'var(--theme-glow)' }}
                  />
                ) : null}

                <div className="relative z-10 flex items-center justify-between gap-2">
                  {isSuggested ? (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: 'var(--theme-accent-soft)',
                        color: 'var(--theme-text)',
                      }}
                    >
                      <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                      Suggested
                    </span>
                  ) : (
                    <span />
                  )}

                  {active ? (
                    <span
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full"
                      style={{
                        backgroundColor: 'var(--theme-accent)',
                        color: 'var(--theme-accent-contrast)',
                      }}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                  ) : null}
                </div>

                <div className="relative z-10">
                  <p
                    className="text-xl font-semibold leading-none"
                    style={{ fontFamily: 'var(--theme-font-display)' }}
                  >
                    {theme.name}
                  </p>
                  <p
                    className="mt-1 line-clamp-1 text-[11px]"
                    style={{ color: 'var(--theme-muted)' }}
                  >
                    {theme.description}
                  </p>
                </div>
              </button>

              {/* Action row */}
              <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-3 py-2">
                <button
                  type="button"
                  onClick={() => onSelect(theme.slug)}
                  className="text-xs font-medium text-[var(--text)] hover:underline"
                >
                  {active ? 'Selected' : 'Select theme'}
                </button>

                <button
                  type="button"
                  onClick={() => setDemoTheme(theme)}
                  className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)] hover:bg-[var(--surface-elevated)]"
                >
                  <Play className="h-3 w-3" aria-hidden="true" />
                  Try demo
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {demoTheme ? (
        <ThemeDemoModal
          theme={demoTheme}
          onClose={() => setDemoTheme(null)}
          onSelect={(slug) => onSelect(slug)}
        />
      ) : null}
    </div>
  );
}
