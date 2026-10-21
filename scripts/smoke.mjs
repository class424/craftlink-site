import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
const root = resolve('dist');
const server = createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  const file = resolve(root, '.' + (path === '/' ? '/index.html' : path));
  if(!file.startsWith(root + '/')) { res.writeHead(400).end(); return; }
  try { res.writeHead(200).end(await readFile(file)); } catch { res.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
try {
  const base = `http://127.0.0.1:${server.address().port}`;
  const html = await (await fetch(base)).text();
  assert(!html.includes('__TITLE__') && !html.includes('__DESCRIPTION__'));
  const paths = [...html.matchAll(/(?:src|href)="(\/[^"#]+)"/g)].map(m => m[1]);
  for (const path of [...paths, '/404.html', '/robots.txt', '/.nojekyll']) {
    const r = await fetch(base + path); assert.equal(r.status, 200, path); await r.arrayBuffer();
  }
  assert((await (await fetch(base + '/404.html')).text()).includes('Back to'));
  console.log('HTTP smoke passed: production homepage, bundles, icon, custom 404, robots and .nojekyll.');
} finally { await new Promise(resolve => server.close(resolve)); }
