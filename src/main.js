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
  let fresh = false;
  let warning = '';
  try {
    const stored = storage.read();
    fresh = stored === undefined;
    if (!fresh) prefs = validate(stored);
  } catch {
    warning = 'loadError';
  }

  function render(message = '') {
    const dark = prefs.theme === 'system' ? system.matches : prefs.theme === 'dark';
    style.textContent = themeCSS(prefs, dark, css);
    if (!style.textContent) style.remove();
    else if (!style.isConnected) document.head.append(style);
    panel.update(prefs, dark, message);
  }

  function save(next, message) {
    prefs = validate(next);
    try {
      storage.write(prefs);
    } catch {
      message = 'saveError';
    }
    render(message);
  }

  try {
    const panelRoot = host.attachShadow({mode:'closed'});
    panel = createPanel(panelRoot, css.panel, save);
    document.documentElement.append(host);
    render(warning);
    if (fresh) {
      // A complete record marks the first visit even if the user ignores the card.
      panel.welcome();
      try { storage.write(defaults); }
      catch { render('saveError'); }
    }
    system.addEventListener('change', () => {
      if (prefs.theme === 'system') render();
    });
  } catch {
    host.remove();
    style.remove();
    console.warn('Dialog Enhanced could not initialize.');
  }
}
