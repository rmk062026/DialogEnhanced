export const defaults = Object.freeze({
  enabled: true, theme: 'system', accent: '#818cf8', size: 16,
  density: 'comfortable', typography: true, navigation: true,
  calendar: true, components: true, animations: true
});

export function validate(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('Expected settings object');
  const result = {...defaults};
  for (const [key, item] of Object.entries(value)) {
    if (!Object.hasOwn(defaults, key)) throw Error('Unknown preference');
    let valid = typeof item === 'boolean';
    switch (key) {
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
