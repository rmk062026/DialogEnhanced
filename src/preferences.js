export const defaults = Object.freeze({
  enabled: true, theme: 'system', accent: '#818cf8', size: 16,
  layout: 'enhanced', language: 'en', collapsed: false, sidebar: 236,
  content: 1280, card: 'medium', radius: 12, illustrations: true,
  dashboard: true, messages: true, documents: true, logbook: true, menus: true,
  density: 'comfortable', typography: true, navigation: true,
  calendar: true, components: true, animations: true
});

export function validate(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Expected settings object');
  const result = {...defaults};
  // The old controls switch also covered shortcuts and popup surfaces.
  if (value.components === false) {
    result.dashboard = false;
    result.menus = false;
  }
  for (const [key, item] of Object.entries(value)) {
    if (!Object.hasOwn(defaults, key)) throw Error('Unknown preference');
    let valid = typeof item === 'boolean';
    switch (key) {
      case 'layout': valid = ['original','enhanced','desktop'].includes(item); break;
      case 'language': valid = ['en','nb'].includes(item); break;
      case 'card': valid = ['small','medium','large'].includes(item); break;
      case 'sidebar': valid = Number.isInteger(item) && item >= 200 && item <= 320; break;
      case 'content': valid = Number.isInteger(item) && item >= 920 && item <= 1760; break;
      case 'radius': valid = Number.isInteger(item) && item >= 0 && item <= 24; break;
      case 'theme': valid = ['dark','light','system'].includes(item); break;
      case 'density': valid = ['comfortable','compact'].includes(item); break;
      case 'size': valid = Number.isInteger(item) && item >= 14 && item <= 22; break;
      case 'accent': valid = typeof item === 'string' && /^#[\da-f]{6}$/i.test(item); break;
    }
    if (!valid) throw Error('Invalid ' + key);
    result[key] = item;
  }
  return result;
}
