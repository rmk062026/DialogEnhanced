// Only reviewed static vocabulary can cross the export boundary.
const safeTags = new Set(('html body main article section div header footer nav a span p h1 h2 h3 h4 button input select textarea dialog table th td ul li img svg app-goals app-goal-dialog app-my-profile app-contacts app-work-placement app-activities app-loading-box mat-action-list mat-list-item mat-list mat-progress-spinner mat-spinner mat-error mat-expansion-panel app-chat app-documents app-logbook app-root app-layout app-home app-header-nav-bar app-footer-nav-bar app-home-card-slider mat-toolbar mat-card mat-card-title mat-card-header mat-card-content mat-icon').split(' '));
const safeClasses = new Set(('mat-typography mat-app-background mat-toolbar mat-primary mat-warn mat-mdc-form-field mat-mdc-list-item mat-mdc-button-base mat-mdc-raised-button mat-mdc-card-content mat-elevation-z4 grid content-padding main-goal-item main-goal-title goal-description sub-goal-item sub-goal-title sub-goal-description sub-goal-arrow progress-badge comment-icon status-icon spinner-track spinner-indicator progress-hero-icon section-header primary-counselor-card calendar-container today-marker-text message-width scroll-container search-input bg-white bg-color-primary bg-sky-700 active-route clip-path shortcut-image active-day-card text-white text-black text-gray-600 text-blue-300 cal-month-view cal-day-cell cal-header cal-week-view cal-today day selected today').split(' '));
const inspectedTokens = ['--de-bg','--de-text','--de-panel','--de-accent','--de-link',
  '--de-nav','--de-line','--de-muted','--de-high','--de-progress','--de-track','--de-success','--de-danger','--de-pending',
  '--mdc-circular-progress-active-indicator-color','--mdc-list-list-item-label-text-color',
  '--mdc-list-list-item-supporting-text-color','--mat-badge-background-color',
  '--mat-toolbar-container-background-color','--mdc-elevated-card-container-color',
  '--mdc-dialog-container-color','--mat-menu-container-color','--mat-option-label-text-color'];

function parseRGB(value) {
  // Firefox can serialize color-mix() as fractional sRGB rather than rgb().
  const srgb = /^color\(srgb ([01](?:\.\d{1,10})?) ([01](?:\.\d{1,10})?) ([01](?:\.\d{1,10})?)(?: \/ ([01](?:\.\d{1,10})?))?\)$/.exec(value);
  if (srgb) {
    const channels = srgb.slice(1,4).map(Number);
    const alpha = Number(srgb[4] ?? 1);
    if (alpha > 1 || channels.some(channel => channel > 1)) return null;
    return [...channels.map(channel => Math.round(channel*255)),alpha];
  }
  const match = /^rgba?\((\d{1,3}), (\d{1,3}), (\d{1,3})(?:, (0|1|0?\.\d+))?\)$/.exec(value);
  if (!match) return null;
  return [...match.slice(1,4).map(Number), Number(match[4] ?? 1)];
}

export function contrastRatio(a,b) {
  function light(rgb) {
    return rgb.slice(0,3).reduce((sum,c,i)=>{
      const s = c/255;
      return sum + [0.2126,0.7152,0.0722][i] * (s <= .04045 ? s/12.92 : ((s+.055)/1.055)**2.4);
    },0);
  }
  const x = light(a), y = light(b);
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
}

export function inspectAppearance(target) {
  const records = [];
  for (let node = target; node && records.length < 10; node = node.parentElement) {
    const style = getComputedStyle(node);
    const properties = {};
    for (const key of inspectedTokens) {
      const value = style.getPropertyValue(key).trim();
      if (/^#[a-f0-9]{6}$/i.test(value) || parseRGB(value) || /^rgb\(\d{1,3} \d{1,3} \d{1,3}\)$/.test(value)) {
        properties[key] = value;
      }
    }
    const tag = safeTags.has(node.localName) ? node.localName : 'other';
    const classes = [...node.classList].filter(name => safeClasses.has(name));
    // Don't expose selectors from stylesheets, DOM attributes or inline styles.
    const selector = (tag === 'other' ? '' : tag) + classes.map(name=>'.'+name).join('');
    records.push({
      tag, classes, selector: selector || null, depth: records.length,
      border: parseRGB(style.borderTopColor),
      display: style.display, position: style.position,
      fontSize: Math.round(parseFloat(style.fontSize)), fontWeight: Number(style.fontWeight),
      foreground: parseRGB(style.color), background: parseRGB(style.backgroundColor),
      properties, complex: style.backgroundImage !== 'none' || style.opacity !== '1'
    });
  }
  let backdrop = null;
  for (const record of records.reverse()) {
    const bg = record.background;
    if (record.complex || !bg) backdrop = null;
    else if (bg[3] === 1) backdrop = bg;
    else if (backdrop) backdrop = backdrop.slice(0,3).map((c,i)=>c*(1-bg[3])+bg[i]*bg[3]);
    record.effectiveBackground = backdrop?.slice(0,3).map(Math.round) ?? null;
    const fg = record.foreground;
    const dark = Object.hasOwn(record.properties,'--de-bg');
    record.flags = [];
    if (dark && bg?.[3] === 1 && contrastRatio(bg,[0,0,0]) > 12) record.flags.push('light surface in dark theme');
    if (dark && bg?.[3] === 1 && bg.slice(0,3).join() === '33,150,243') record.flags.push('original blue surface');
    const ratio = backdrop && fg?.[3] === 1 ? contrastRatio(fg,backdrop) : null;
    record.contrast = ratio === null ? null : Number(ratio.toFixed(2));
    record.check = ratio === null ? 'manual' : ratio < 4.5 ? 'potentially low' : 'pass';
  }
  return records.reverse();
}
