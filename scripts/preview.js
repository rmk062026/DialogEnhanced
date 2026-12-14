import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

// Only expose the synthetic preview and its exact source dependencies.
const files = new Set([
  '/preview/viewports.html','/preview/index.html', '/preview/preview.js',
  ...['main','panel','preferences','tokens','theme','diagnostics','locale'].map(name => '/src/' + name + '.js'),
  ...['base','goals','secondary','layout','desktop','collapsed','dashboard','menus','messages','records','material','navigation','calendar','components','panel'].map(name => '/styles/' + name + '.css')
]);
createServer(async (req,res) => {
  const path = req.url === '/preview/' ? '/preview/index.html' : req.url;
  if (req.method !== 'GET' || !files.has(path)) return res.writeHead(404).end();
  try {
    const body = await readFile('.' + path);
    const type = {js:'text/javascript',css:'text/css',html:'text/html'}[path.split('.').pop()];
    res.writeHead(200, {'Content-Type':type + '; charset=utf-8'}).end(body);
  } catch {
    res.writeHead(404).end();
  }
}).listen(8080,'127.0.0.1',()=>console.log('http://127.0.0.1:8080/preview/'));
