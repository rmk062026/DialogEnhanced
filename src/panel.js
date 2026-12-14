import { inspectAppearance } from './diagnostics.js';
import { defaults, validate } from './preferences.js';
import { accentFor } from './theme.js';

export function createPanel(root, css, save) {
  const features = {
    typography: 'Enhanced typography', navigation: 'Navigation',
    calendar: 'Calendar', components: 'Cards, controls & tables', animations: 'Animations'
  };
  const toggle = (key, label) => `<label>${label}<input type="checkbox" name="${key}"></label>`;
  // Only static markup. Imported values are assigned via form properties.
  root.innerHTML = `
    <button id="open" aria-label="Dialog Enhanced settings" aria-haspopup="dialog" title="Dialog Enhanced">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>
      </svg>
    </button>
    <dialog aria-labelledby="title" lang="en">
      <header><h2 id="title">Dialog Enhanced</h2><button id="close" aria-label="Close settings">×</button></header>
      ${toggle('enabled', 'Enable enhancements')}
      <label>Appearance<select name="theme"><option value="system">System</option><option value="dark">Dark</option><option value="light">Original light</option></select></label>
      <small></small>
      <fieldset><legend>Dark theme</legend>
        <label>Accent<input type="color" name="accent"></label>
        <label>Font size <output></output><input type="range" min="14" max="22" name="size" aria-label="Font size"></label>
        <label>Layout<select name="density"><option value="comfortable">Comfortable</option><option value="compact">Compact</option></select></label>
        ${Object.entries(features).map(([key,label]) => toggle(key,label)).join('')}
      </fieldset>
      <footer><button id="import">Import</button><button id="export">Export</button><button id="reset">Reset defaults</button></footer>
      <input type="file" hidden accept=".json,application/json">
      <details><summary>Local diagnostics</summary>
        <p>Choose Inspect, then hover over a component for 4 seconds. Only reviewed style information is included.</p>
        <button id="inspect">Inspect</button> <button id="report" disabled>Export diagnostics</button>
        <pre></pre>
      </details>
      <div role="status"></div>
    </dialog>`;
  const sheet = document.createElement('style');
  sheet.textContent = css;
  root.append(sheet);
  const find = selector => root.querySelector(selector);
  const dialog = find('dialog');
  const file = find('[type=file]');
  const status = find('[role=status]');
  let current;
  find('#open').onclick = () => { clearTimeout(timer); dialog.showModal(); };
  find('#close').onclick = () => dialog.close();
  dialog.oninput = ({target}) => {
    if (!target.name) return;
    const value = target.type === 'checkbox' ? target.checked :
      target.type === 'range' ? target.valueAsNumber : target.value;
    save({...current, [target.name]: value});
  };
  find('#reset').onclick = () => save(defaults, 'Defaults restored.');
  find('#import').onclick = () => file.click();
  file.onchange = async () => {
    const selected = file.files[0];
    file.value = '';
    if (!selected) return;
    try {
      if (selected.size > 8192) throw Error();
      const data = JSON.parse(await selected.text());
      if (!Object.keys(data).length) throw Error();
      save(validate(data), 'Preferences imported.');
    } catch {
      status.textContent = 'Invalid settings. Choose a Dialog Enhanced JSON file up to 8 KB.';
    }
  };
  function download(data, name) {
    try {
      const link = document.createElement('a');
      link.download = name;
      link.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)], {type:'application/json'}));
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      status.textContent = 'Could not export settings.';
    }
  };
  find('#export').onclick = () => download(current, 'dialog-enhanced.json');
  let report;
  let timer;
  const exportReport = find('#report');
  exportReport.onclick = () => download(report, 'dialog-diagnostics.json');
  function clearReport() {
    clearTimeout(timer);
    report = undefined;
    exportReport.disabled = true;
    find('pre').textContent = '';
  }
  dialog.onclose = clearReport;
  find('#inspect').onclick = () => {
    dialog.close();
    // The close event fires asynchronously. Arm sampling after it clears old results.
    dialog.addEventListener('close', () => {
      timer = setTimeout(() => {
        try {
          const hovered = document.querySelectorAll(':hover');
          const target = hovered[hovered.length - 1];
          if (!target || target === root.host) throw Error();
          report = inspectAppearance(target);
          find('pre').textContent = JSON.stringify(report, null, 2);
          exportReport.disabled = false;
        } catch {
          find('pre').textContent = 'No sample. Try again over a page element.';
        }
        dialog.showModal();
      }, 4000);
    }, {once:true});
  };
  return {
    update(p, dark, message) {
      current = p;
      root.host.toggleAttribute('dark', dark);
      root.host.toggleAttribute('motion', p.animations && p.enabled);
      root.host.style.setProperty('--accent', accentFor(p.accent, dark));
      for (const input of root.querySelectorAll('[name]')) {
        if (input.type === 'checkbox') input.checked = p[input.name];
        else input.value = p[input.name];
      }
      find('output').textContent = p.size + ' px';
      find('small').textContent = !p.enabled ? 'Enhancements paused.' :
        dark ? 'Dark theme active' : 'Original light theme active. Options below apply in dark mode.';
      status.textContent = message;
    }
  };
}
