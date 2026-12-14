// Keep the requested accent unchanged when it already works on the theme surfaces.
export function accentFor(hex, dark) {
  let rgb = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
  function luminance() {
    return rgb.reduce((sum, c, i) => {
      const v = c / 255;
      return sum + [0.2126,0.7152,0.0722][i] * (v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4);
    }, 0);
  }
  while (dark ? luminance() < .30 : luminance() > .14) {
    rgb = rgb.map(c => Math.round(c * .9 + (dark ? 25.5 : 0)));
  }
  return 'rgb(' + rgb.join(' ') + ')';
}

export function themeCSS(p, dark, css) {
  if (!p.enabled || !dark) return '';
  const compact = p.density === 'compact';
  return [
    `:root {
      --de-accent: ${p.accent};
      --de-link: ${accentFor(p.accent, true)};
      --de-gap: ${compact ? 6 : 12}px;
      font-size: ${p.size}px !important;
    }`,
    css.base, css.material,
    p.typography && 'body, .mat-typography {font-family: system-ui, sans-serif !important; line-height: 1.55;}',
    p.navigation && css.navigation,
    p.components && css.components,
    p.calendar && css.calendar,
    p.animations && `@media (prefers-reduced-motion: no-preference) {
      ${[p.navigation && 'nav a, app-footer-nav-bar footer > a', p.components && 'button:not([class]), app-home .grid .mat-elevation-z4 .bg-sky-700', p.calendar && '.cal-month-view .cal-day-cell'].filter(Boolean).join(', ') || ':root:not(*)'} {
        transition: background-color 150ms, border-color 150ms;
      }
    }`
  ].filter(Boolean).join('\n');
}
