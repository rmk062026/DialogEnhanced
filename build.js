import { providerURL } from './src/platform.js';
import { updateMetadata } from './scripts/metadata.js';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const { version } = JSON.parse(read('package.json'));
const updates = updateMetadata(process.env.RELEASE_REPOSITORY, process.env.RELEASE_TAG, version);
const styles = Object.fromEntries(['base','goals','secondary','layout','desktop','collapsed','dashboard','menus','messages','records','material','navigation','calendar','components','panel']
  .map(name => [name, read('styles/' + name + '.css')]));
// Static, named imports only. Keep the bundle readable and dependency-free.
const source = ['platform','preferences','tokens','theme','diagnostics','locale','panel','main'].map(name =>
  read('src/' + name + '.js').replace(/^import .*;$/gm, '').replace(/^export /gm, '')
).join('\n');
const bundle = `// ==UserScript==
// @name         Dialog Enhanced
// @namespace    https://dialog.jobloop.no/
// @version      ${version}
// @license      MIT
// @description  Unofficial visual enhancements for supported Proplan Tiltak Dialog installations.
${updates}// @noframes
// @include      ${providerURL}
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// ==/UserScript==

/*
${read('LICENSE').trim()}
*/

(() => {
'use strict';
${source}
activatePlatform(() => start(${JSON.stringify(styles,null,2)}, {
  read: () => GM_getValue('preferences'),
  write: value => GM_setValue('preferences', value)
}));
})();
`;
mkdirSync('dist', {recursive:true});
writeFileSync('dist/dialog-enhanced.user.js', bundle);
