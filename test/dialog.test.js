import test, {before, after} from 'node:test';
import {contrastRatio} from '../src/diagnostics.js';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {firefox} from 'playwright';
import {validate, defaults} from '../src/preferences.js';
import {themeCSS, accentFor} from '../src/theme.js';

// Firefox serializes color-mix() as fractional color(srgb ...), while other
// computed colors use rgb(). Resolve both through the browser's color parser.
async function renderedContrast(page, colors) {
  const channels = await page.evaluate(pair => {
    const context=document.createElement('canvas').getContext('2d');
    return pair.map(value=>{
      context.clearRect(0,0,1,1);
      context.fillStyle=value;
      context.fillRect(0,0,1,1);
      return Array.from(context.getImageData(0,0,1,1).data);
    });
  },colors);
  assert.ok(channels.every(rgb=>rgb[3]===255), 'Expected opaque color pair '+colors);
  return contrastRatio(...channels);
}

const bundle = readFileSync('dist/dialog-enhanced.user.js','utf8');

test('strict preferences, defaults and malicious imports', () => {
  assert.deepEqual(validate({}), defaults);
  for(const bad of [null, [], {enabled:1}, {theme:'auto'}, {density:false}, {size:30},
    {accent:'#123456;}'}, JSON.parse('{"__proto__":{}}')]) assert.throws(()=>validate(bad));
  assert.equal(themeCSS({...defaults,layout:'original'},false,{}),'');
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
    for(const pair of colors) assert.ok(await renderedContrast(page,pair)>=4.5, pair.join(" / "));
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
      sample.style.cssText = 'position:fixed;top:110px;left:5px;background:color(srgb 0.1 0.1 0.1);color:#222;--de-link:private-token';
      sample.textContent = 'private-text';
      document.body.append(sample);
      panel.querySelector('#group-diagnostics').open=true;
    });
    await click('#inspect');
    await page.locator('#private-identifier').hover();
    await page.waitForFunction(()=>!panel.querySelector('#report').disabled,null,{timeout:7000});
    const data=await page.evaluate(()=>panel.querySelector('pre').textContent);
    assert.doesNotMatch(data,/private-/);
    const record=JSON.parse(data)[0];
    assert.deepEqual(record.classes,['text-black']);
    assert.equal(record.check,'potentially low');
    assert.deepEqual(record.background,[26,26,26,1]);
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

test('0.2 preferences migrate without opting in to a sidebar',()=>{
  const legacy={theme:'light',components:false,calendar:false,animations:false,accent:'#107aea'};
  const migrated=validate(legacy);
  assert.equal(migrated.layout,'enhanced');
  assert.equal(migrated.dashboard,false);
  assert.equal(migrated.menus,false);
  for(const key of Object.keys(legacy)) assert.equal(migrated[key],legacy[key]);
  for(const invalid of [{layout:'mobile'},{language:'de'},{radius:25},{card:'huge'},{content:0},{sidebar:400},{collapsed:'yes'}])
    assert.throws(()=>validate(invalid));
});

async function desktopFixture(t) {
  const page=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'dark',reducedMotion:'reduce'});
  t.after(()=>page.close());
  page.setDefaultTimeout(4000);
  const fixture=readFileSync('preview/index.html','utf8').replace(/<script type="module".*<\/script>/,'');
  await page.route('**/*',r=>r.fulfill({contentType:'text/html',body:fixture}));
  await page.goto('https://dialog.jobloop.no/mock');
  await page.evaluate(()=>{
    const attach=Element.prototype.attachShadow;
    Element.prototype.attachShadow=function(options){ return window.panel=attach.call(this,options); };
    window.GM_getValue=()=>({layout:'desktop'});
    window.GM_setValue=(_,p)=>window.saved=p;
    window.originalFooter=document.querySelector('footer');
    window.originalLinks=[...originalFooter.children];
    window.snapshot=()=>['footer','mat-toolbar','.content-padding','.grid','body','.message-width','mat-card'].map(s=>{
      const el=document.querySelector(s);
      const {x,y,width,height}=el.getBoundingClientRect();
      const {backgroundColor,color}=getComputedStyle(el);
      return {x,y,width,height,backgroundColor,color};
    });
    window.initial=snapshot();
  });
  await page.addScriptTag({content:bundle});
  const set=(name,value)=>page.evaluate(([name,value])=>{
    const el=panel.querySelector('[name='+name+']');
    if(el.type==='checkbox') el.checked=value;
    else el.value=value;
    el.dispatchEvent(new Event('input',{bubbles:true}));
  },[name,value]);
  return {page,set,css:(s,key)=>page.locator(s).first().evaluate((el,key)=>getComputedStyle(el)[key],key)};
}

test('desktop keyboard collapse keeps Angular links, labels and route state',async t=>{
  const {page,set,css}=await desktopFixture(t);
  await set('sidebar',288);
  assert.equal(await css('footer','width'),'288px');
  assert.equal(await css('mat-toolbar','left'),'288px');
  await page.evaluate(()=>panel.querySelector('#rail').focus());
  await page.keyboard.press('Enter');
  assert.equal(await css('footer','width'),'76px');
  assert.equal(await page.evaluate(()=>saved.collapsed),true);
  const link=page.getByRole('link',{name:'Calendar',exact:true});
  await link.focus();
  assert.notEqual(await link.evaluate(el=>getComputedStyle(el).outlineStyle),'none');
  await page.keyboard.press('Enter');
  await page.waitForSelector('footer .active-route[href="#schedule"]');
  assert.ok(await page.evaluate(()=>originalLinks.every((link,i)=>originalFooter.children[i]===link)));
  await page.evaluate(()=>panel.querySelector('#rail').focus());
  await page.keyboard.press('Space');
  assert.equal(await css('footer','width'),'288px');
});

test('responsive breakpoints and dynamic footer fallback',async t=>{
  const {page,set,css}=await desktopFixture(t);
  await set('collapsed',true);
  for(const [width,height,desktop] of [[390,844,false],[820,900,false],[1079,800,false],[1080,519,false],[1080,520,true],[1440,900,true]]){
    await page.setViewportSize({width,height});
    assert.equal(await css('footer','width'),(desktop?76:width)+'px');
    assert.equal(await page.evaluate(()=>getComputedStyle(panel.querySelector('#rail')).display),desktop?'flex':'none');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.equal(await css('footer .text-xs','position'),desktop?'absolute':'static');
  }
  await page.evaluate(()=>originalFooter.remove());
  assert.equal(await css('app-layout','paddingLeft'),'0px');
  assert.equal(await page.evaluate(()=>getComputedStyle(panel.querySelector('#rail')).display),'none');
  await page.evaluate(()=>document.querySelector('app-footer-nav-bar').append(originalFooter.cloneNode(true)));
  assert.equal(await css('footer','width'),'76px');
});

test('theme changes never move the chosen navigation and disabling restores the fixture',async t=>{
  const {page,set,css}=await desktopFixture(t);
  for (const layout of ['original','enhanced','desktop']){
    await set('layout',layout);
    for(const theme of ['light','dark']){
      await set('theme',theme);
      assert.equal(await css('footer','width'),layout==='desktop'?'236px':'1440px');
      assert.equal(await css('body','backgroundColor'),theme==='dark'?'rgb(13, 17, 23)':'rgb(255, 255, 255)');
    }
  }
  await set('enabled',false);
  assert.deepEqual(await page.evaluate(()=>snapshot()),await page.evaluate(()=>initial));
  assert.equal(await page.evaluate(()=>getComputedStyle(panel.querySelector('#rail')).display),'none');
});

test('independent route styles, dynamic elements, density and decorative art',async t=>{
  const {page,set,css}=await desktopFixture(t);
  await set('radius',18);
  assert.equal(await css('.message-width','borderRadius'),'18px');
  await set('messages',false);
  assert.equal(await css('.message-width','borderRadius'),'0px');
  assert.equal(await css('app-logbook .text','borderRadius'),'18px');
  await set('documents',false);
  assert.equal(await css('app-documents mat-action-list','boxShadow'),'none');
  await set('content',960);
  assert.equal(await css('.content-padding','maxWidth'),'960px');
  await set('density','compact');
  assert.equal(await css('.grid','gap'),'12px');
  await set('card','small');
  const small=await css('.grid','gridTemplateColumns');
  await set('card','large');
  assert.notEqual(await css('.grid','gridTemplateColumns'),small);
  await set('illustrations',false);
  assert.equal(await css('.grid .bg-color-primary','display'),'none');
  assert.ok(await page.locator('.grid .bg-sky-700').first().isVisible());
  await page.evaluate(()=>{
    document.querySelector('.grid .bg-color-primary').innerHTML='<img class="shortcut-image" alt="Important diagram">';
    document.querySelector('app-chat').insertAdjacentHTML('beforeend','<div class="fixed w-full"><div class="bg-white"></div></div>');
  });
  assert.notEqual(await css('.grid .bg-color-primary','display'),'none');
  assert.equal(await css('app-chat .fixed','width'),'1204px');
});

test('settings language, keyboard escape, categories and focus restoration',async t=>{
  const {page,set}=await desktopFixture(t);
  await page.evaluate(()=>panel.querySelector('#open').focus());
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>panel.querySelectorAll('details').length),7);
  await set('language','nb');
  assert.equal(await page.evaluate(()=>panel.querySelector('#group-layout summary').textContent),'Oppsett');
  assert.equal(await page.evaluate(()=>panel.querySelector('#rail').title),'Slå sammen sidefeltet');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!panel.querySelector('dialog').open);
  assert.equal(await page.evaluate(()=>panel.activeElement?.id),'open');
});

test('viewport lab renders three synthetic sizes without external requests',async t=>{
  const page=await browser.newPage();
  t.after(()=>page.close());
  const external=[];
  await page.route('**/*',route=>{
    const url=new URL(route.request().url());
    if(url.origin!=='http://127.0.0.1:8080'||!/^\/(preview|src|styles)\/[a-z]+\.(js|html|css)$/.test(url.pathname)){
      external.push(url.origin);
      return route.abort();
    }
    return route.fulfill({path:'.'+url.pathname});
  });
  await page.goto('http://127.0.0.1:8080/preview/viewports.html');
  const frame=page.frameLocator('iframe');
  await frame.locator('#dialog-enhanced-ui').waitFor({state:'attached'});
  for(const width of [1440,820,390]){
    await page.locator('[data-width="'+width+'"]').click();
    await frame.locator('footer').evaluate(e=>new Promise(resolve=>e.ownerDocument.defaultView.requestAnimationFrame(()=>resolve())));
    assert.equal(await frame.locator('footer').evaluate(el=>el.offsetWidth),width===1440?236:width);
  }
  assert.deepEqual(external,[]);
});

test('desktop light theme preserves active navigation and menu readability',async t=>{
  const {page,set,css}=await desktopFixture(t);
  await set('theme','light');
  await set('accent','#ffffff');
  await page.locator('[popovertarget=profile]').first().click();
  assert.ok(await page.locator('#profile').isVisible());
  const ink=await css('footer .active-route','color');
  const surface=await css('footer .active-route','backgroundColor');
  assert.ok(await renderedContrast(page,[ink,surface])>=4.5, ink+" / "+surface);
  await page.keyboard.press('Escape');
  await set('layout','original');
  assert.deepEqual(await page.evaluate(()=>snapshot()),await page.evaluate(()=>initial));
});
