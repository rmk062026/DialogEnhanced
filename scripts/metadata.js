export function updateMetadata(repository, tag, version) {
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.test(version)) {
    throw Error('Expected a stable major.minor.patch version');
  }
  if (!repository && !tag) return '';
  if (tag !== 'v' + version) throw Error('Release tag must match package.json');
  if (!/^[a-z0-9][a-z0-9-]*\/[a-z0-9_.-]+$/i.test(repository ?? '') ||
      ['.', '..'].includes(repository.split('/')[1])) {
    throw Error('Expected a GitHub owner/repository');
  }
  const url = 'https://github.com/' + repository;
  const asset = url + '/releases/latest/download/dialog-enhanced.user.js';
  return [
    '// @homepageURL  ' + url,
    '// @supportURL   ' + url + '/issues',
    '// @updateURL    ' + asset,
    '// @downloadURL  ' + asset,
    ''
  ].join('\n');
}
