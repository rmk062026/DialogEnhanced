import { start } from '../src/main.js';

const css = {};
await Promise.all(['base','material','navigation','calendar','components','panel'].map(async name => {
  css[name] = await (await fetch('../styles/' + name + '.css')).text();
}));
start(css, {
  read: () => JSON.parse(localStorage.getItem('preview-preferences') ?? '{"theme":"dark"}'),
  write: value => localStorage.setItem('preview-preferences', JSON.stringify(value))
});
