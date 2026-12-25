import server from './api/raid.js';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const types = {
  html: 'text/html; charset=utf-8',
  css: 'text/css',
  js: 'text/javascript',
  woff2: 'font/woff2',
  txt: 'text/plain',
};
const host = createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  if (path === '/api/raid') {
    server.emit('request', req, res);
    return;
  }
  const name = path === '/' ? 'index.html' : path.slice(1);
  if (!/^[\w.-]+\.(html|css|js|txt|woff2)$/.test(name)) return res.writeHead(404).end();
  try {
    let buf = await readFile(new URL('./dist/' + name, import.meta.url));
    res.writeHead(200, { 'Content-Type': types[name.split('.').pop()] });
    res.end(buf);
  } catch {
    res.writeHead(404).end();
  }
});
host.on('upgrade', (...args) => server.emit('upgrade', ...args));
host.listen(Number(process.env.PORT) || 8080, '127.0.0.1', () =>
  console.log('Snack Stack listening on http://127.0.0.1:' + host.address().port),
);
