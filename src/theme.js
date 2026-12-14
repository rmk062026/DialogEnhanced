import { designTokens } from './tokens.js';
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

// Component files keep palette rules above the separator and geometry below.
// Changing layout never removes the active palette or writes to application nodes.
export function themeCSS(p, dark, css) {
  const arranged = p.layout !== 'original';
  if (!p.enabled || (!arranged && !dark)) return '';
  const desktop = p.layout === 'desktop';
  const modules = [designTokens(p,dark,accentFor(p.accent,dark))];
  if (dark) modules.push(css.base,css.material);
  else if (p.theme !== 'original') modules.push('app-footer-nav-bar footer > a.text-blue-300:is(.active-route,:hover,:focus-visible) {color:var(--de-link); background-color:var(--de-tint)}');
  if (arranged) {
    modules.push(css.layout);
    modules.push(`:root {font-size:${p.size}px}`);
    if (p.typography) modules.push('body, .mat-typography {font-family:var(--de-font);line-height:1.55}');
  }

  function component(source,enabled) {
    const [shared,desktopRules] = source.split('/* desktop */');
    const [palette,geometry] = shared.split('/* layout */');
    if (dark) modules.push(palette);
    if (arranged && enabled) modules.push(geometry);
    if (desktop && enabled) modules.push(desktopRules);
  }
  for (const name of ['navigation','components','dashboard','calendar','menus','messages','goals','secondary']) {
    component(css[name],p[name]);
  }
  for (const route of ['documents','logbook']) {
    component(css.records.replaceAll('APP_RECORDS','app-'+route),p[route]);
  }
  if (desktop) {
    modules.push(css.desktop);
    if (p.collapsed) modules.push(css.collapsed);
  }
  if (arranged && !p.illustrations) modules.push(`
    app-home .grid .mat-elevation-z4 .bg-color-primary:has(+ .bg-sky-700):has(> .shortcut-image:only-child:is([aria-hidden=true],img:not([alt]),img[alt=""])) {
      display:none;
    }`);
  if (arranged && p.animations) modules.push(`@media (prefers-reduced-motion: no-preference) {
    app-footer-nav-bar footer > a, app-home .grid .mat-elevation-z4, button:not([class]) {
      transition: background-color 150ms, border-color 150ms, box-shadow 150ms;
    }
  }`);
  const rules = modules.filter(Boolean).join('\n');
  // Omit optional paint declarations entirely so native borders and shadows win.
  return p.theme === 'original' ? rules.replace(/\/\* paint \*\/[^;]+;/g,'') : rules;
}
