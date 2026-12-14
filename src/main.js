import { defaults, validate } from './preferences.js';
import { themeCSS } from './theme.js';
import { createPanel } from './panel.js';

export function start(css, storage) {
  if (document.getElementById('dialog-enhanced-ui')) return;
  const host = document.createElement('div');
  host.id = 'dialog-enhanced-ui';
  const style = document.createElement('style');
  const system = matchMedia('(prefers-color-scheme: dark)');
  let panel;
  let prefs = defaults;
  let warning = '';
  try {
    prefs = validate(storage.read());
  } catch {
    warning = 'Could not load preferences. Using defaults.';
  }

  function render(message = '') {
    const dark = prefs.theme === 'system' ? system.matches : prefs.theme === 'dark';
    style.textContent = themeCSS(prefs, dark, css);
    panel.update(prefs, dark, message);
  }

  function save(next, message) {
    prefs = validate(next);
    try {
      storage.write(prefs);
    } catch {
      message = 'Changes apply here but could not be saved.';
    }
    render(message);
  }

  try {
    const panelRoot = host.attachShadow({mode:'closed'});
    panel = createPanel(panelRoot, css.panel, save);
    document.head.append(style);
    document.documentElement.append(host);
    render(warning);
    system.addEventListener('change', () => {
      if (prefs.theme === 'system') render();
    });
  } catch {
    host.remove();
    style.remove();
    console.warn('Dialog Enhanced could not initialize.');
  }
}
