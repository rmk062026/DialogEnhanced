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

// A missing shell leaves all navigation in its original position. The toggle inside
// the shadow root inherits its visibility from the same CSS condition.
export function themeCSS(p, dark, css) {
  if (!p.enabled) return '';
  const desktop = p.layout === 'desktop';
  const enhanced = p.layout !== 'original';
  if (!dark && !enhanced) return '';
  const compact = p.density === 'compact';
  const card = {small:156, medium:210, large:300}[p.card];
  const modules = [`:root {
    --de-accent: ${p.accent};
    --de-link: ${accentFor(p.accent,dark)};
    --de-gap: ${compact ? 6 : 12}px;
    --de-radius: ${p.radius}px;
    --de-space: ${compact ? 12 : 20}px;
    --de-card: ${card}px;
    --de-max: ${p.content}px;
    --de-rail: ${p.collapsed ? 76 : p.sidebar}px;
    --de-shadow: 0 0 0 1px var(--de-line), 0 5px 16px #0001;
    --de-font: system-ui, sans-serif;
    ${dark || desktop || p.size !== 16 ? 'font-size:'+p.size+'px !important;' : ''}
  }`];
  if (dark) modules.push(css.base, css.material);
  if (enhanced) {
    modules.push(css.layout);
    if (desktop) modules.push(css.desktop);
    if (desktop && p.collapsed) modules.push(css.collapsed);
    if (dark || desktop) {
      if (p.typography) modules.push('body, .mat-typography {font-family:var(--de-font) !important;line-height:1.55}');
      if (p.navigation) modules.push(css.navigation);
      if (p.components) modules.push(css.components);
      if (p.dashboard) modules.push(css.dashboard);
      if (p.calendar) modules.push(css.calendar);
      if (p.menus) modules.push(css.menus);
      if (p.messages) modules.push(css.messages);
      for (const route of ['documents','logbook']) {
        if (p[route]) modules.push(css.records.replaceAll('APP_RECORDS','app-'+route));
      }
    }
    if (!p.illustrations) modules.push(`
      app-home .grid .mat-elevation-z4 .bg-color-primary:has(+ .bg-sky-700):has(> .shortcut-image:only-child:is([aria-hidden=true],img:not([alt]),img[alt=""])) {
        display:none;
      }`);
    if (p.animations && (desktop || dark)) modules.push(`@media (prefers-reduced-motion: no-preference) {
      app-footer-nav-bar footer > a, app-home .grid .mat-elevation-z4, button:not([class]) {
        transition: background-color 150ms, border-color 150ms, box-shadow 150ms;
      }
    }`);
  }
  return modules.filter(Boolean).join('\n');
}
