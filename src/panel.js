import { inspectAppearance } from './diagnostics.js';
import { defaults, validate } from './preferences.js';
import { accentFor } from './theme.js';
import { translate, uiLanguage } from './locale.js';

export function createPanel(root, css, save) {
  const text = key => `<span data-label="${key}"></span>`;
  const toggle = key => `<label>${text(key)}<input type="checkbox" name="${key}"></label>`;
  const select = (key,choices) => `<label>${text(key)}<select name="${key}">${choices.map(choice =>
    `<option value="${choice}" data-label="${choice}"></option>`).join('')}</select></label>`;
  const range = (key,min,max) => `<label for="${key}">${text(key)}
    <output for="${key}"></output><input type="range" id="${key}" name="${key}" min="${min}" max="${max}"></label>`;
  const action = key => `<button id="${key}" data-label="${key}"></button>`;
  const group = (key,markup) => `<details id="group-${key}" ${key==='general'?'open':''}>
    <summary>${text(key)}</summary>${markup}</details>`;
  root.innerHTML = `
    <button id="rail" aria-expanded="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16M16 9l-3 3 3 3"/>
      </svg><span>Dialog</span>
    </button>
    <button id="open" aria-haspopup="dialog" title="Dialog Enhanced">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>
      </svg>
    </button>
    <aside hidden aria-labelledby="welcome-heading">
      <header><h2 id="welcome-heading" data-label="welcome"></h2><button id="dismiss">×</button></header>
      <p>${text('hint')}</p>
      ${action('keep')}${action('night')}${action('modern')}${action('customize')}
    </aside>
    <dialog aria-labelledby="title">
      <header><h2 id="title">Dialog Enhanced</h2><button id="close">×</button></header>
      <div role="status"></div>
      ${group('general',toggle('enabled')+`<label>${text('language')}<select name="language">
        <option value="auto" data-label="auto"></option><option value="en">English</option><option value="nb">Norsk bokmål</option></select></label>`+
        select('theme',['original','system','dark','light'])+select('layout',['original','enhanced','desktop']))}
      ${group('appearance',`<label>${text('accent')}<input type="color" name="accent"></label>`+
        range('size',14,22)+range('radius',0,24)+toggle('typography')+toggle('animations'))}
      ${group('layout',select('density',['comfortable','compact'])+select('card',['small','medium','large'])+
        range('sidebar',200,320)+range('content',920,1760)+toggle('collapsed')+`<p>${text('caption')}</p>`)}
      ${group('features',['navigation','dashboard','goals','secondary','illustrations','calendar','messages','documents','logbook','menus','components'].map(toggle).join(''))}
      ${group('advanced',`<footer>${action('import')}${action('export')}${action('reset')}</footer>
        <input type="file" hidden accept=".json,application/json">`)}
      ${group('diagnostics',`<p>${text('help')}</p>${action('inspect')} ${action('focusSample')} ${action('report')}<pre></pre>`)}
      ${group('about',`<p>Dialog Enhanced · MIT</p><p>${text('intro')}</p>`)}
    </dialog>`;
  const sheet = document.createElement('style');
  sheet.textContent = css;
  root.append(sheet);
  const find = selector => root.querySelector(selector);
  const dialog = find('dialog');
  const file = find('[type=file]');
  const status = find('[role=status]');
  let current;
  const local = key => translate(key,root.host.lang);
  const rail = find('#rail');
  rail.onclick = () => save({...current,collapsed:!current.collapsed});
  const welcome = find('aside');
  const launcher = find('#open');
  function dismiss() {
    welcome.hidden = true;
    launcher.focus({preventScroll:true});
  }
  launcher.onclick = () => { clearTimeout(timer); dismiss(); dialog.showModal(); };
  find('#customize').onclick = () => launcher.click();
  find('#dismiss').onclick = find('#keep').onclick = dismiss;
  welcome.onkeydown = event => { if (event.key === 'Escape') dismiss(); };
  find('#night').onclick = () => { dismiss(); save({...current,theme:'dark'}); };
  find('#modern').onclick = () => { dismiss(); save({...current,layout:'desktop'}); };
  find('#close').onclick = () => dialog.close();
  dialog.oninput = ({target}) => {
    if (!target.name) return;
    const value = target.type === 'checkbox' ? target.checked :
      target.type === 'range' ? target.valueAsNumber : target.value;
    save({...current, [target.name]: value});
  };
  find('#reset').onclick = () => save(defaults, 'restored');
  find('#import').onclick = () => file.click();
  file.onchange = async () => {
    const selected = file.files[0];
    file.value = '';
    if (!selected) return;
    try {
      if (selected.size > 8192) throw Error();
      const data = JSON.parse(await selected.text());
      if (!Object.keys(data).length) throw Error();
      save(validate(data), 'imported');
    } catch {
      status.textContent = local('invalid');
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
      status.textContent = local('exportError');
    }
  };
  find('#export').onclick = () => download(current, 'dialog-enhanced.json');
  let report;
  let timer;
  const exportReport = find('#report');
  exportReport.disabled = true;
  exportReport.onclick = () => download(report, 'dialog-diagnostics.json');
  function clearReport() {
    clearTimeout(timer);
    report = undefined;
    exportReport.disabled = true;
    find('pre').textContent = '';
  }
  dialog.onclose = clearReport;
  find('#inspect').onclick = () => sample(false);
  find('#focusSample').onclick = () => sample(true);
  function sample(focusMode) {
    dialog.close();
    // The close event fires asynchronously. Arm sampling after it clears old results.
    dialog.addEventListener('close', () => {
      timer = setTimeout(() => {
        try {
          const target = focusMode ? document.activeElement : Array.from(document.querySelectorAll(':hover')).at(-1);
          if (!target || target === root.host || target === document.body || target === document.documentElement) throw Error();
          report = inspectAppearance(target);
          find('pre').textContent = JSON.stringify(report, null, 2);
          exportReport.disabled = false;
        } catch {
          find('pre').textContent = local('noSample');
        }
        dialog.showModal();
      }, 4000);
    }, {once:true});
  };
  return {
    welcome() { welcome.hidden = false; },
    update(p, dark, message) {
      const relabel = current?.language !== p.language;
      current = p;
      if (relabel) {
        root.host.lang = uiLanguage(p.language);
        for (const el of root.querySelectorAll('[data-label]')) el.textContent = local(el.dataset.label);
        for (const key of ['open','close','dismiss']) find('#'+key).setAttribute('aria-label',local(key));
      }
      rail.title = local(p.collapsed ? 'expand' : 'collapse');
      rail.setAttribute('aria-label',rail.title);
      rail.setAttribute('aria-expanded',String(!p.collapsed));
      root.host.toggleAttribute('dark', dark);
      root.host.toggleAttribute('motion', p.animations && p.enabled);
      root.host.style.setProperty('--accent', accentFor(p.accent, dark));
      for (const input of root.querySelectorAll('[name]')) {
        if (input.type === 'checkbox') input.checked = p[input.name];
        else input.value = p[input.name];
      }
      find('[name=accent]').disabled = p.theme === 'original';
      for (const control of root.querySelectorAll('[name=sidebar],[name=content],[name=collapsed],[name=card]')) {
        control.disabled = p.layout !== 'desktop';
      }
      for (const output of root.querySelectorAll('output')) {
        output.textContent = p[output.getAttribute('for')] + ' px';
      }
      status.textContent = local(message || (!p.enabled ? 'paused' : ''));
    }
  };
}
