const FONT_CSS_VARS = {
  cormorant: 'var(--font-cormorant), Georgia, serif',
  playfair: 'var(--font-playfair), Georgia, serif',
  jakarta: 'var(--font-jakarta), system-ui, sans-serif',
  caveat: 'var(--font-caveat), cursive',
  fredoka: 'var(--font-fredoka), sans-serif',
  nunito: 'var(--font-nunito), sans-serif',
};

/**
 * Maps a validated theme record into inline CSS custom properties so templates
 * stay completely decoupled from theme styling choices.
 */
export function getThemeStyle(theme) {
  if (!theme || !theme.palette) return {};

  const { palette, fonts, background, decorations } = theme;

  return {
    '--theme-bg': palette.bg,
    '--theme-surface': palette.surface,
    '--theme-surface-elevated': palette.surfaceElevated,
    '--theme-text': palette.text,
    '--theme-muted': palette.muted,
    '--theme-accent': palette.accent,
    '--theme-accent-soft': palette.accentSoft,
    '--theme-accent-contrast': palette.accentContrast,
    '--theme-border': palette.border,
    '--theme-font-display': FONT_CSS_VARS[fonts?.display] || FONT_CSS_VARS.cormorant,
    '--theme-font-body': FONT_CSS_VARS[fonts?.body] || FONT_CSS_VARS.jakarta,
    '--theme-font-script': FONT_CSS_VARS[fonts?.script] || FONT_CSS_VARS.caveat,
    '--theme-bg-layer': background?.primary || palette.bg,
    '--theme-bg-secondary': background?.secondary || 'none',
    '--theme-grain-opacity': String(background?.grainOpacity ?? 0.04),
    '--theme-seal': decorations?.envelopeSealColor || palette.accent,
    '--theme-glow': decorations?.glowColor || palette.accentSoft,
  };
}
