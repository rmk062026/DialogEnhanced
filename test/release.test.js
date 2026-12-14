import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {updateMetadata} from '../scripts/metadata.js';

const {version} = JSON.parse(readFileSync('package.json'));
const bundle = readFileSync('dist/dialog-enhanced.user.js','utf8');
test('stable GitHub URLs stay fixed across tags',()=>{
  const urls=updateMetadata('example/dialog','v1.0.0','1.0.0');
  assert.equal(urls,updateMetadata('example/dialog','v2.1.0','2.1.0'));
  for(const key of ['updateURL','downloadURL']){
    assert.ok(urls.includes('// @'+key+' '.repeat(13-key.length)+'https://github.com/example/dialog/releases/latest/download/dialog-enhanced.user.js'));
  }
  assert.equal(updateMetadata(undefined,undefined,version),'');
});
test('invalid tag, missing repository and metadata injection fail closed',()=>{
  for(const repo of [undefined,'../test','owner/..','foo/bar\n// @grant evil','a/b/c']){
    assert.throws(()=>updateMetadata(repo,'v'+version,version));
  }
  for(const tag of ['main','v1.0.0-rc1','v01.0.0','v1.0.1',undefined]){
    assert.throws(()=>updateMetadata('example/dialog',tag,'1.0.0'));
  }
});
test('installed identity, storage and update metadata',()=>{
  assert.match(bundle,/^\/\/ @name +Dialog Enhanced$/m);
  assert.match(bundle,/^\/\/ @namespace +https:\/\/dialog\.jobloop\.no\/$/m);
  assert.ok(bundle.includes('// @version      '+version+'\n'));
  assert.ok(bundle.includes("GM_getValue('preferences'"));
  assert.ok(bundle.includes("GM_setValue('preferences'"));
  const repo=process.env.RELEASE_REPOSITORY;
  if(repo) assert.ok(bundle.includes(updateMetadata(repo,'v'+version,version)));
  else assert.doesNotMatch(bundle,/@(?:download|update)URL/);
});

test('standalone distribution contains MIT notice',()=>{
  assert.match(bundle,/^\/\/ @license +MIT$/m);
  assert.ok(bundle.includes(readFileSync('LICENSE','utf8').trim()));
});
