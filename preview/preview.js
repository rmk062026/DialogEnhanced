import { start } from '../src/main.js';

const css = {};
await Promise.all(['base','goals','secondary','layout','desktop','collapsed','dashboard','menus','messages','records','material','navigation','calendar','components','panel'].map(async name => {
  css[name] = await (await fetch('../styles/' + name + '.css')).text();
}));
start(css, {
  read: () => JSON.parse(localStorage.getItem('preview-preferences') ?? '{"theme":"dark","layout":"desktop"}'),
  write: value => localStorage.setItem('preview-preferences', JSON.stringify(value))
});
