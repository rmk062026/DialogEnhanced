import test, {before, after} from 'node:test';
import {contrastRatio} from '../src/diagnostics.js';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {firefox} from 'playwright';
import {validate, defaults} from '../src/preferences.js';
import {themeCSS, accentFor} from '../src/theme.js';

const bundle = readFileSync('dist/dialog-enhanced.user.js','utf8');

test('strict preferences, defaults and malicious imports', () => {
  assert.deepEqual(validate({}), defaults);
  for(const bad of [null, [], {enabled:1}, {theme:'auto'}, {density:false}, {size:30},
    {accent:'#123456;}'}, JSON.parse('{"__proto__":{}}')]) assert.throws(()=>validate(bad));
  assert.equal(themeCSS(defaults,false,{}),'');
  assert.equal(themeCSS({...defaults,enabled:false},true,{}),'');
  assert.notEqual(accentFor('#000000',true),'rgb(0 0 0)');
});

test('minimal standalone metadata',()=>{
  assert.deepEqual(bundle.match(/@grant +\w+/g).map(v=>v.split(/ +/)[1]), ['GM_getValue','GM_setValue']);
  assert.doesNotMatch(bundle,/fetch\(|XMLHttpRequest|document\.cookie|localStorage|@require|@connect/);
});

let browser;
const home = mkdtempSync(tmpdir()+'/dialog-test-');
before(async()=>{
  browser = await firefox.launch({env:{...process.env,HOME:home}});
});
after(async()=>{
  await browser?.close();
  rmSync(home,{recursive:true,force:true});
});

test('Firefox synthetic SPA and preferences', async t=>{
  const page = await browser.newPage({colorScheme:'dark',reducedMotion:'reduce'});
  page.setDefaultTimeout(4000);
  const fixture = readFileSync('preview/index.html','utf8').replace(/<script type="module".*<\/script>/,'');
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  // Fulfill every request in memory. No live application traffic.
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:fixture}));
  await page.goto('https://example.invalid/');
  await page.addScriptTag({content:bundle});
  assert.equal(await page.locator('#dialog-enhanced-ui').count(),0);
  await page.goto('https://dialog.jobloop.no/mock');
  await page.evaluate(()=>{
    window.GM_getValue = (_,fallback)=> window.saved ?? fallback;
    window.GM_setValue = (_,value)=> window.saved=value;
    const attach = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function(options) {
      return window.panel = attach.call(this,options);
    };
  });
  const inject = ()=>page.addScriptTag({content:bundle});
  const snapshot = ()=>page.evaluate(()=>['body','mat-toolbar','footer','mat-card','mat-card-title','.grid .bg-color-primary','.grid .bg-sky-700','.day'].map(selector=>{
    const style=getComputedStyle(document.querySelector(selector));
    return [style.backgroundColor,style.color];
  }));
  const original = await snapshot();
  await inject();
  await inject();
  assert.equal(await page.locator('#dialog-enhanced-ui').count(),1);
  const themed = ()=>page.evaluate(()=>!!getComputedStyle(document.body).getPropertyValue('--de-bg'));
  assert.ok(await themed());
  await t.test('dashboard palette and card contrast', async()=>{
    const colors=await snapshot();
    assert.equal(colors[0][0],'rgb(13, 17, 23)');
    for(const i of [1,2]) assert.equal(colors[i][0],'rgb(22, 27, 34)');
    assert.equal(colors[5][0],'rgb(33, 38, 45)');
    for(const i of [3,6]) assert.deepEqual(colors[i],['rgb(28, 33, 40)','rgb(230, 237, 243)']);
    assert.equal(colors[4][1],colors[3][1]);
    assert.equal(colors[7][1],colors[3][1]);
    assert.equal(await page.locator('svg circle').getAttribute('fill'),'#6ecabe');
  });
  await page.emulateMedia({colorScheme:'light'});
  await page.waitForFunction(()=>!getComputedStyle(document.body).getPropertyValue('--de-bg'));
  assert.deepEqual(await snapshot(),original);
  const click = selector=>page.evaluate(s=>panel.querySelector(s).click(),selector);
  const change = (name,value)=>page.evaluate(([name,value])=>{
    const input=panel.querySelector('[name='+name+']');
    input.value=value;
    input.dispatchEvent(new Event('input',{bubbles:true}));
  },[name,value]);
  await click('#open');
  await change('theme','dark');
  await change('size','19');
  assert.equal(await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize),'19px');
  await click('[name=enabled]');
  assert.equal(await themed(),false);
  assert.deepEqual(await snapshot(),original);
  await click('[name=enabled]');
  await page.keyboard.press('Escape');
  await page.locator('nav a').last().click();
  await page.waitForFunction(()=>location.hash==='#schedule');
  await t.test('route highlighting, dynamic overlays and custom accent', async()=>{
    await page.waitForSelector('footer a.active-route[href="#schedule"]');
    await change('accent','#101010');
    const colors=await page.evaluate(()=>{
      document.body.insertAdjacentHTML('beforeend','<div role="menu"><div role="option" aria-selected="true">Example</div></div><div role="tooltip">Tip</div>');
      return ['footer .active-route','[role=option]','[role=tooltip]'].map(s=>{
        const style=getComputedStyle(document.querySelector(s));
        return [style.color, style.backgroundColor];
      });
    });
    assert.equal(colors[0][0],colors[1][0]);
    assert.equal(colors[2][1],'rgb(33, 38, 45)');
    for(const pair of colors) assert.ok(contrastRatio(...pair.map(v=>v.match(/\d+/g).map(Number)))>=4.5);
  });
  const shadow = ()=>page.locator('.cal-today').evaluate(e=>getComputedStyle(e).boxShadow);
  assert.notEqual(await shadow(),'none');
  await click('#open');
  await click('[name=calendar]');
  assert.equal(await shadow(),'none');
  const download = page.waitForEvent('download');
  await click('#export');
  const path = await (await download).path();
  assert.equal(JSON.parse(readFileSync(path)).size,19);
  await click('#reset');
  assert.deepEqual(await page.evaluate(()=>saved),defaults);
  const file = await page.evaluateHandle(()=>panel.querySelector('[type=file]'));
  await file.setInputFiles(path);
  await page.waitForFunction(()=>saved.size===19);
  await file.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{"size":99}')});
  await page.waitForFunction(()=>panel.querySelector('[role=status]').textContent.includes('Invalid'));
  assert.equal(await page.evaluate(()=>saved.size),19);
  await t.test('local diagnostics exclude page data and flag low contrast',async()=>{
    await page.evaluate(()=>{
      const sample = document.createElement('div');
      sample.id = 'private-identifier';
      sample.className = 'text-black private-class';
      sample.style.cssText = 'position:fixed;top:5px;left:5px;background:#111;color:#222;--de-link:private-token';
      sample.textContent = 'private-text';
      document.body.append(sample);
      panel.querySelector('details').open=true;
    });
    await click('#inspect');
    await page.locator('#private-identifier').hover();
    await page.waitForFunction(()=>!panel.querySelector('#report').disabled,null,{timeout:7000});
    const data=await page.evaluate(()=>panel.querySelector('pre').textContent);
    assert.doesNotMatch(data,/private-/);
    const record=JSON.parse(data)[0];
    assert.deepEqual(record.classes,['text-black']);
    assert.equal(record.check,'potentially low');
    assert.equal(record.tag,'div');
  });
  await page.evaluate(()=>{window.GM_setValue=()=>{throw Error()};});
  await click('#reset');
  assert.match(await page.evaluate(()=>panel.querySelector('[role=status]').textContent),/could not be saved/);
  assert.deepEqual(errors,[]);
});

test('local preview loads ES modules and applies its default theme', async t=>{
  const page = await browser.newPage();
  await page.route('**/*', route=>{
    const path = new URL(route.request().url()).pathname;
    if (!/^\/(preview|src|styles)\/[a-z]+\.(js|html|css)$/.test(path)) return route.abort();
    return route.fulfill({path:'.'+path});
  });
  await page.goto('http://127.0.0.1:8080/preview/index.html');
  await page.waitForSelector('#dialog-enhanced-ui',{state:'attached',timeout:4000});
  assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(13, 17, 23)');
});

test('old preferences survive upgrade and repeated initialization',async()=>{
  const page=await browser.newPage();
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<main>Example</main>'}));
  await page.addInitScript(()=>{
    window.GM_getValue=()=>({size:18,accent:'#8ca6ff',theme:'dark',density:'compact'});
    window.GM_setValue=()=>{throw Error('unexpected write')};
  });
  await page.goto('https://dialog.jobloop.no/mock');
  for(let i=0;i<2;i++){
    await page.addScriptTag({content:bundle});
    assert.deepEqual(await page.evaluate(()=>{
      const root=getComputedStyle(document.documentElement);
      return [root.fontSize,root.getPropertyValue('--de-accent'),root.getPropertyValue('--de-gap')];
    }),['18px','#8ca6ff','6px']);
    await page.reload();
  }
});

test('contrast thresholds for custom accents and dark surfaces',()=>{
  assert.equal(contrastRatio([0,0,0],[255,255,255]),21);
  for(const hex of [defaults.accent,'#000000','#112244','#008800','#ff00ff','#ffffff']){
    const color=accentFor(hex,true).match(/\d+/g).map(Number);
    for(const surface of [[13,17,23],[22,27,34],[28,33,40],[33,38,45]]){
      assert.ok(contrastRatio(color,surface)>=4.5);
    }
  }
});

test('late components, selected dates, focus, status colors and restoration', async()=>{
  const page=await browser.newPage({colorScheme:'dark',reducedMotion:'reduce'});
  await page.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<body class="mat-app-background mat-typography"><app-root></app-root></body>'}));
  await page.goto('https://dialog.jobloop.no/mock');
  if(process.env.DIALOG_PUBLIC_CSS) await page.addStyleTag({path:process.env.DIALOG_PUBLIC_CSS});
  await page.evaluate(()=>{
    window.GM_getValue=()=>({});
    window.GM_setValue=()=>{};
  });
  await page.addScriptTag({content:bundle});
  await page.evaluate(()=>{
    document.querySelector('app-root').innerHTML=`
      <app-home><app-header-nav-bar><mat-toolbar class="mat-toolbar mat-primary">Title</mat-toolbar></app-header-nav-bar>
      <div class="grid"><a class="mat-elevation-z4 bg-sky-700" href="#demo"><div class="text-white">Link</div></a></div></app-home>
      <div class="cal-month-view"><div class="cal-day-cell"><span class="day selected">3</span><span class="day today">4</span>
      <span class="event-marker" style="background-color:#008844"></span></div></div>
      <dialog open><input type="search"><button>OK</button></dialog>`;
  });
  await page.locator('input').focus();
  const get=(selector,key)=>page.locator(selector).evaluate((el,k)=>getComputedStyle(el)[k],key);
  assert.equal(await get('mat-toolbar','backgroundColor'),'rgb(22, 27, 34)');
  assert.equal(await get('.text-white','color'),'rgb(230, 237, 243)');
  assert.equal(await get('.today','backgroundColor'),'rgb(129, 140, 248)');
  assert.equal(await get('.selected','color'),'rgb(230, 237, 243)');
  assert.equal(await get('.event-marker','backgroundColor'),'rgb(0, 136, 68)');
  assert.equal(await get('dialog','backgroundColor'),'rgb(28, 33, 40)');
  assert.equal(await get('input','outlineColor'),'rgb(129, 140, 248)');
  await page.emulateMedia({colorScheme:'light'});
  await page.waitForFunction(()=>!getComputedStyle(document.body).getPropertyValue('--de-bg'));
  assert.notEqual(await get('dialog','backgroundColor'),'rgb(28, 33, 40)');
});
