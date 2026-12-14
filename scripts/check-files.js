import { lstatSync, readFileSync } from 'node:fs';

// Inspect tracked files too, even if force-added against .gitignore.
const paths = readFileSync(0,'utf8').split('\0').filter(Boolean);
if (!paths.includes('build.js')) throw Error('Missing Git file inventory');
const allowed = new Set([
  '.gitignore','package.json','package-lock.json','build.js','LICENSE',
  'COVERAGE.md','README.md','SECURITY.md','PRIVACY.md','CONTRIBUTING.md','CHANGELOG.md',
  '.github/workflows/ci.yml','.github/workflows/release.yml',
  '.github/ISSUE_TEMPLATE/bug.md','.github/ISSUE_TEMPLATE/feature.md',
  'scripts/check-files.js','scripts/metadata.js','scripts/preview.js',
  'preview/viewports.html','preview/index.html','preview/preview.js','test/dialog.test.js','test/release.test.js',
  ...['platform','main','preferences','tokens','theme','diagnostics','locale','panel'].map(n=>'src/'+n+'.js'),
  ...['base','goals','secondary','layout','desktop','collapsed','dashboard','menus','messages','records','material','navigation','calendar','components','panel'].map(n=>'styles/'+n+'.css')
]);
for (const path of paths) {
  if (!allowed.has(path) || !lstatSync(path).isFile()) {
    throw Error('Unreviewed distribution path. Inspect git ls-files locally before publishing.');
  }
}
console.log('Checked ' + paths.length + ' public paths.');
